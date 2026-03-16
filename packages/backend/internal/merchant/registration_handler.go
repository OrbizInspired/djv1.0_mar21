package merchant

import (
	"net/http"

	db "dealjosh-backend/internal/db/generated"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
)

// RegisterStoreRequest matches the React payload exactly
type RegisterStoreRequest struct {
	StoreName    string  `json:"name" binding:"required"`
	CategoryID   int32   `json:"category_id" binding:"required"` // 🌟 Added
	StateID      int32   `json:"state_id" binding:"required"`
	CityID       int32   `json:"city_id" binding:"required"`
	Pincode      string  `json:"pincode" binding:"required"`
	AreaLocality string  `json:"area" binding:"required"`
	Landmark     string  `json:"landmark"`
	FullAddress  string  `json:"address" binding:"required"`
	Lat          float64 `json:"lat"`
	Lng          float64 `json:"lng"`
	IsActive     bool    `json:"is_active"`                 // 🌟 Added
	Mobile       string  `json:"mobile" binding:"required"` // Renamed from PrimaryMobile
	OwnerName    string  `json:"owner_name"`
}

func (h *Handler) RegisterStore(c *gin.Context) {
	var req RegisterStoreRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 1. GET MERCHANT ID FROM CONTEXT
	ctxID, exists := c.Get("merchant_id")
	var merchantID int64
	if exists {
		merchantID = ctxID.(int64)
	}

	ctx := c.Request.Context()

	// 2. START ATOMIC TRANSACTION
	tx, err := h.db.Begin(ctx)
	if err != nil {
		h.logger.Error("failed to begin transaction", "error", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Internal server error"})
		return
	}
	defer tx.Rollback(ctx)

	qtx := h.queries.WithTx(tx)

	// 3. CREATE MERCHANT (If not already created during Discovery)
	if merchantID == 0 {
		m, err := qtx.CreateMerchant(ctx, db.CreateMerchantParams{
			PrimaryMobile: req.Mobile,
			OwnerName:     req.OwnerName,
		})
		if err != nil {
			h.handleRegistrationError(c, err)
			return
		}
		merchantID = m.ID
	}

	// 4. CREATE THE STORE
	s, err := qtx.CreateStore(ctx, db.CreateStoreParams{
		MerchantID: pgtype.Int8{Int64: merchantID, Valid: true},
		Name:       req.StoreName,
		CategoryID: pgtype.Int4{Int32: req.CategoryID, Valid: true}, // 🌟 Added Category
	})
	if err != nil {
		h.handleRegistrationError(c, err)
		return
	}

	// 5. CREATE STORE LOCATION (Detailed Address & GPS)
	_, err = qtx.CreateStoreLocation(ctx, db.CreateStoreLocationParams{
		StoreID:      pgtype.Int8{Int64: s.ID, Valid: true},
		CityID:       req.CityID,
		Lat:          pgtype.Float8{Float64: req.Lat, Valid: true},
		Lng:          pgtype.Float8{Float64: req.Lng, Valid: true},
		Pincode:      req.Pincode,
		Landmark:     pgtype.Text{String: req.Landmark, Valid: req.Landmark != ""},
		AreaLocality: req.AreaLocality,
		FullAddress:  req.FullAddress,
		IsActive:     req.IsActive, // 🌟 Added IsActive
	})
	if err != nil {
		h.handleRegistrationError(c, err)
		return
	}

	// 6. CREATE STORE MEMBERSHIP
	_, err = tx.Exec(ctx,
		"INSERT INTO store_memberships (merchant_id, store_id, role) VALUES ($1, $2, 'OWNER')",
		merchantID, s.ID,
	)
	if err != nil {
		h.logger.Error("failed to create store membership", "error", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to link store to profile"})
		return
	}

	// 7. COMMIT EVERYTHING
	if err := tx.Commit(ctx); err != nil {
		h.logger.Error("failed to commit registration", "error", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to finalize registration"})
		return
	}

	// 8. GENERATE TEMP TOKEN
	// In the next step, we'll replace this with h.auth.GenerateToken(merchantID)
	tempToken := "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.temp_token_for_dashboard"

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Welcome to DealJosh! Store created.",
		"store_id": s.ID,
		"token":    tempToken, // 🌟 React saves this to dj_token
	})
}

// handleRegistrationError checks for unique constraint violations
func (h *Handler) handleRegistrationError(c *gin.Context, err error) {
	if pgErr, ok := err.(*pgconn.PgError); ok && pgErr.Code == "23505" {
		c.JSON(http.StatusConflict, gin.H{
			"error": "Record already exists.",
			"code":  "CONFLICT_ERROR",
		})
		return
	}
	h.logger.Error("Registration operation failed", "error", err)
	c.JSON(http.StatusInternalServerError, gin.H{"error": "Registration failed"})
}
