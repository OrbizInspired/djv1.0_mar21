package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/joho/godotenv"

	"dealjosh-backend/internal/auth"
	"dealjosh-backend/internal/db/generated"
	"dealjosh-backend/internal/merchant"
)

func main() {
	// 1. Initialize Logger
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	// 2. Load .env (Optional now that we hardcode the critical bits for testing)
	_ = godotenv.Load()

	// 3. 🛡️ Bulletproof Database Connection
	// We use raw strings here to bypass any .env parsing or encoding issues with "!"
	dbUser := "postgres"
	dbPass := "JoshPass2026!"
	dbHost := "35.200.211.252"
	dbPort := "5432"
	dbName := "postgres"

	// Construct DSN manually
	dsn := fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=disable",
		dbUser, dbPass, dbHost, dbPort, dbName)

	// Configure the pool
	config, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		logger.Error("Failed to parse database config", "error", err)
		os.Exit(1)
	}

	// Create connection pool
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	dbPool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		logger.Error("Failed to create pgx pool", "error", err)
		os.Exit(1)
	}

	// 🔥 THE "10-DAY KILLER" CHECK: Ping the database before starting
	if err := dbPool.Ping(ctx); err != nil {
		logger.Error("❌ DATABASE CONNECTION FAILED: Check your IP Whitelist on GCP", "error", err)
		os.Exit(1)
	}
	logger.Info("✅ DATABASE CONNECTED SUCCESSFULLY")

	// 4. Initialize Handlers
	queries := generated.New(dbPool)
	authH := auth.NewHandler(dbPool, queries, logger)
	merchantH := merchant.NewHandler(dbPool, queries, logger)

	// 5. Setup Router
	r := gin.Default()

	// 🛡️ CORS setup
	corsConfig := cors.DefaultConfig()
	corsConfig.AllowAllOrigins = true
	corsConfig.AllowHeaders = []string{"Origin", "Content-Type", "Authorization"}
	r.Use(cors.New(corsConfig))

	// 🏗️ API V1 Group
	v1 := r.Group("/api/v1")
	{
		// Public Auth Routes
		v1.GET("/discover", authH.DiscoverUser)
		v1.POST("/verify-otp", authH.VerifyOTP)
		v1.GET("/categories", merchantH.ListCategories)

		// Secure Merchant Routes
		m := v1.Group("/merchant")
		m.Use(auth.AuthMiddleware())
		{
			m.POST("/register", merchantH.RegisterStore)
			m.GET("/dashboard", func(c *gin.Context) {
				mID, _ := c.Get("merchant_id")
				c.JSON(200, gin.H{
					"merchant_id": mID,
					"status":      "verified",
					"sales":       5400,
				})
			})
		}
	}

	// 6. Start Server
	logger.Info("🚀 Server starting on :8080")
	if err := r.Run(":8080"); err != nil {
		logger.Error("Server failed to start", "error", err)
		os.Exit(1)
	}
}
