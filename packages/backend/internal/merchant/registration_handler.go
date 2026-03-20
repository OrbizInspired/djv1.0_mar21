package merchant

import (
	"fmt"
	"net/http"

	db "dealjosh-backend/internal/db/generated"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
)

type RegisterStoreRequest struct {
	StoreName    string  `json:"name" binding:"required"`
	CategoryID   int32   `json:"category_id" binding:"required"`
	CityID       int32   `json:"city_id" binding:"required"` // Resolved from GPS or Dropdown
	Pincode      string  `json:"pincode" binding:"required"`
	UnitNo       string  `json:"unit_no"`
	RoadName     string  `json:"road_name"`
	AreaLocality string  `json:"area_locality" binding:"required"`
	Landmark     string  `json:"landmark"`
	FullAddress  string  `json:"full_address"`
	Lat          float64 `json:"lat"`
	Lng          float64 `json:"lng"`
	IsActive     bool    `json:"is_active"`
	Mobile       string  `json:"mobile" binding:"required"`
	OwnerName    string  `json:"owner_name"`
}

func (h *Handler) RegisterStore(c *gin.Context) {
	var req RegisterStoreRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ctxID, exists := c.Get("merchant_id")
	var merchantID int64
	if exists {
		if id, ok := ctxID.(int64); ok {
			merchantID = id
		}
	}

	ctx := c.Request.Context()
	tx, err := h.db.Begin(ctx)
	if err != nil {
		h.logger.Error("failed transaction start", "err", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Server error"})
		return
	}
	defer tx.Rollback(ctx)

	qtx := h.queries.WithTx(tx)

	// Create Merchant if new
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

	// Create Store
	s, err := qtx.CreateStore(ctx, db.CreateStoreParams{
		MerchantID: pgtype.Int8{Int64: merchantID, Valid: true},
		Name:       req.StoreName,
		CategoryID: req.CategoryID,
	})
	if err != nil {
		h.handleRegistrationError(c, err)
		return
	}

	// Formatting address for DB
	finalAddr := req.FullAddress
	if finalAddr == "" {
		finalAddr = fmt.Sprintf("%s, %s, %s", req.UnitNo, req.RoadName, req.AreaLocality)
	}

	// Create Location
	_, err = qtx.CreateStoreLocation(ctx, db.CreateStoreLocationParams{
		StoreID:      pgtype.Int8{Int64: s.ID, Valid: true},
		CityID:       req.CityID,
		BranchName:   "Main",
		Lat:          req.Lat,
		Lng:          req.Lng,
		Pincode:      req.Pincode,
		Landmark:     req.Landmark,
		AreaLocality: req.AreaLocality,
		FullAddress:  finalAddr,
		IsActive:     pgtype.Bool{Bool: req.IsActive, Valid: true},
	})
	if err != nil {
		h.handleRegistrationError(c, err)
		return
	}

	if err := tx.Commit(ctx); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Commit failed"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"status": "SUCCESS", "message": "Store Launched!"})
}

func (h *Handler) handleRegistrationError(c *gin.Context, err error) {
	if pgErr, ok := err.(*pgconn.PgError); ok && pgErr.Code == "23505" {
		c.JSON(http.StatusConflict, gin.H{"error": "Duplicate entry"})
		return
	}
	c.JSON(http.StatusInternalServerError, gin.H{"error": "Registration failed"})
}
