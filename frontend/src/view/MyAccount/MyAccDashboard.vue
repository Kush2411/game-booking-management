<template>
  <div class="booking-container">
    <div class="header headrborder mb-3">
      <h1 class="title mb-3">Dashboard</h1>
    </div>

    <!-- Category Tabs -->
    <div class="tabs">
      <Button
        v-for="category in categories"
        :key="category.id"
        :class="['tab-btn', { active: activeTab === category.id }]"
        @click="activeTab = category.id"
      >
        {{ category.name }}
      </Button>
    </div>

    <!-- Stats Box -->
    <div class="content" v-if="categories.length > 0">
      <div class="stat-box">
        <div class="stat-value">
          {{ selectedCategory ? selectedCategory.remaining_hours : 0 }}
        </div>
        <div class="stat-label">
          Remaining {{ selectedCategory ? selectedCategory.category.name : '' }} Hours
        </div>
        <i class="pi pi-gamepad stat-icon"></i>
      </div>
      <div class="stat-box">
        <div class="stat-value">
          {{ selectedCategory ? selectedCategory.total_hours : 0 }}
        </div>
        <div class="stat-label">
          Total {{ selectedCategory ? selectedCategory.category.name : '' }} Hours
        </div>
        <i class="pi pi-gamepad stat-icon"></i>
      </div>
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      categories: [],
      activeTab: null,
      membershipData: null, // store membership response
    };
  },
  computed: {
    // Dynamically get the selected category details
    selectedCategory() {
      if (!this.membershipData?.remaining || !this.activeTab) return null;
      return this.membershipData.remaining.find(
        (item) => item.category._id === this.activeTab
      );
    },
  },
  mounted() {
    this.getCategory();
    this.getMembership();
  },
  methods: {
    async getCategory() {
      try {
        const response = await APIService.get("category/dropdown");
        if (Array.isArray(response.data.data)) {
          this.categories = response.data.data.map((category) => ({
            id: category._id,
            name: category.name,
          }));

          if (this.categories.length > 0) {
            this.activeTab = this.categories[0].id; // default select first
          }
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.Message || "Failed to fetch categories",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching categories",
          life: 3000,
        });
      }
    },
    async getMembership() {
      try {
        const userId = this.$store.state.userInfo.id;
        const response = await APIService.get(`managemembership/${userId}`);

        if (response.data?.success) {
          this.membershipData = response.data.data.manageMembership;
        } else {
          this.$toast.add({
            severity: "warn",
            summary: "No Membership",
            detail: response.data?.Message || "Membership not found",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching membership",
          life: 3000,
        });
      }
    },
  },
};
</script>

<style scoped>
.booking-container {
  color: white;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: white;
}

.content {
  display: flex;
  justify-content: start;
  align-items: center;
  min-height: 150px;
  gap: 20px;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  overflow-x: auto;
  white-space: nowrap;
  padding-bottom: 6px;
}

.tab-btn {
  background-color: transparent;
  color: #9ca3af;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap; /* keep full text */
  flex-shrink: 0;
}

.tab-btn:hover {
  background-color: #e50914 !important;
  border-color: #e50914 !important;
}

.tab-btn.active {
  background-color: #e50914;
  color: white;
}

.tab-btn:hover:not(.active) {
  color: white;
  background-color: rgba(124, 58, 237, 0.1);
}

.headrborder {
  border-bottom: 1px solid #444;
}

.stat-box {
  background-color: #1e1e26;
  border-radius: 12px;
  padding: 20px;
  min-width: 200px;
  text-align: left;
  position: relative;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: white;
}

.stat-label {
  font-size: 14px;
  color: #9ca3af;
  margin-top: 4px;
}

.stat-icon {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 22px;
  color: #9ca3af;
}

@media (max-width: 768px) {
  .content {
    flex-direction: column;
    align-items: center;
  }

  .stat-box {
    width: 100%;
    max-width: none;
    margin: 4px;
  }
}
.tabs::-webkit-scrollbar {
  height: 6px;
}

.tabs::-webkit-scrollbar-thumb {
  background: #444;
  border-radius: 3px;
}

.tabs::-webkit-scrollbar-track {
  background: transparent;
}
@media (max-width: 480px) {
  .tab-btn {
    font-size: 12px; /* smaller text on mobile */
    padding: 6px 12px; /* reduce padding */
  }

  .tabs {
    gap: 4px; /* tighter spacing */
    overflow-x: auto;
    white-space: nowrap;
  }
}
</style>
