package merchant

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgtype"
)

func (h *Handler) ListCategories(c *gin.Context) {
	categories, err := h.queries.ListMasterCategories(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load categories"})
		return
	}
	if categories == nil {
		c.JSON(http.StatusOK, []interface{}{})
		return
	}
	c.JSON(http.StatusOK, categories)
}

func (h *Handler) ListSubCategories(c *gin.Context) {
	parentIDStr := c.Query("parent_id")
	if parentIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "parent_id required"})
		return
	}

	parentID, err := strconv.ParseInt(parentIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid parent_id"})
		return
	}

	// ✅ Correctly using pgtype.Int4 for the nullable parent_id
	arg := pgtype.Int4{
		Int32: int32(parentID),
		Valid: true,
	}

	subCats, err := h.queries.ListSubCategories(c.Request.Context(), arg)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load sub-categories"})
		return
	}

	if subCats == nil {
		c.JSON(http.StatusOK, []interface{}{})
		return
	}
	c.JSON(http.StatusOK, subCats)
}
