package merchant

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// ListStates - For manual override dropdown
func (h *Handler) ListStates(c *gin.Context) {
	states, err := h.queries.ListStates(c.Request.Context())
	if err != nil {
		h.logger.Error("failed to fetch states", "error", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load states"})
		return
	}
	c.JSON(http.StatusOK, states)
}

// ListCities - For manual override dropdown
func (h *Handler) ListCities(c *gin.Context) {
	stateIDStr := c.Query("state_id")
	if stateIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "state_id is required"})
		return
	}

	stateID, err := strconv.ParseInt(stateIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid state_id"})
		return
	}

	cities, err := h.queries.ListCitiesByState(c.Request.Context(), int32(stateID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load cities"})
		return
	}

	if cities == nil {
		c.JSON(http.StatusOK, []interface{}{})
		return
	}
	c.JSON(http.StatusOK, cities)
}
