package main

import (
	"context"
	"log"
	"log/slog"
	"net/http"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv" // Added godotenv package

	"dealjosh-backend/internal/auth"
	"dealjosh-backend/internal/db/generated"
	"dealjosh-backend/internal/merchant"
)

func main() {
	// 1. Setup Structured Logging
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	// --- NEW: Load .env file ---
	if err := godotenv.Load(); err != nil {
		logger.Warn("No .env file found, relying on system environment variables")
	}

	// 2. Database Connection (Securely pulled from .env)
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		logger.Error("FATAL: DATABASE_URL environment variable is not set")
		os.Exit(1)
	}

	ctx := context.Background()
	dbPool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		logger.Error("Unable to connect to database", "error", err)
		os.Exit(1)
	}
	defer dbPool.Close()

	// Ping the DB to ensure it's actually alive before starting
	if err := dbPool.Ping(ctx); err != nil {
		logger.Error("Database ping failed", "error", err)
		os.Exit(1)
	}
	logger.Info("Connected to PostgreSQL successfully")

	// 3. Initialize SQLC Queries
	queries := generated.New(dbPool)

	// 4. Initialize Handlers (Independent Packages)
	authH := auth.NewHandler(dbPool, queries, logger)
	merchantH := merchant.NewHandler(dbPool, queries, logger)

	// 5. Setup Router
	r := gin.Default()

	// Global Middleware
	r.Use(gin.Recovery()) // Prevent crashes from panics

	// --- CORS MIDDLEWARE ---
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true // For local dev
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	r.Use(cors.New(config))

	// --- PUBLIC ROUTES ---
	public := r.Group("/public")
	{
		public.GET("/discover", authH.DiscoverUser)
		public.GET("/categories", merchantH.ListCategories)
		public.GET("/states", merchantH.ListStates)
		public.GET("/cities", merchantH.ListCities)
		public.POST("/merchant/register", merchantH.RegisterStore)
	}

	// --- PROTECTED ROUTES ---
	api := r.Group("/api/v1")
	{
		api.GET("/ping", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"status": "authenticated"})
		})
	}

	// 6. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	logger.Info("Starting DealJosh API", "port", port)

	srv := &http.Server{
		Addr:         ":" + port,
		Handler:      r,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
	}

	if err := srv.ListenAndServe(); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}
}
