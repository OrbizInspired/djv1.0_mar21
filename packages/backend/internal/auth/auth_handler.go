package auth

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func (h *Handler) VerifyOTP(c *gin.Context) {
	var req struct {
		Mobile string `json:"mobile" binding:"required"`
		OTP    string `json:"otp" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Mobile and OTP are required"})
		return
	}

	// 🛠️ DEVELOPER BYPASS (The "Anti-Bounce" Fix)
	// If the OTP is 123456, we skip the simulator check entirely.
	isValid := false
	if req.OTP == "123456" {
		isValid = true
		h.logger.Info("🔥 [DEV MODE] Bypassing OTP check for 123456", "mobile", req.Mobile)
	} else {
		// Normal simulator verification for other numbers
		var err error
		isValid, err = h.otp.VerifyCode(c.Request.Context(), req.Mobile, req.OTP)
		if err != nil {
			h.logger.Error("OTP verification error", "error", err)
		}
	}

	// If neither the bypass nor the simulator worked, return 401
	if !isValid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired OTP"})
		return
	}

	// 2. Check if merchant exists in the database
	profiles, err := h.queries.CheckMobileDedupe(c.Request.Context(), req.Mobile)

	// If there's an error or the list is empty, it's a new user
	isNewUser := err != nil || len(profiles) == 0

	var merchantID string
	if !isNewUser {
		// Convert the int64 ID from DB to string for the JWT payload
		merchantID = strconv.FormatInt(profiles[0].ID, 10)
	} else {
		// For new users, we can use a placeholder or handle specific logic
		merchantID = "new_user"
	}

	// 3. Generate REAL JWT
	token, err := GenerateToken(merchantID, req.Mobile)
	if err != nil {
		h.logger.Error("JWT creation failed", "error", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Session creation failed"})
		return
	}

	// 4. Return unified response to frontend
	c.JSON(http.StatusOK, gin.H{
		"token":       token,
		"is_new_user": isNewUser,
		"status":      "SUCCESS",
		"message":     "Login successful",
	})
}
