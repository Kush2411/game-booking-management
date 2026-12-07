<template>
  <div class="booking-container">
    <div class="header headrborder mb-3">
      <h1 class="title mb-3">Plan History</h1>
    </div>
    <div class="content">
      <DataTable
        :value="filteredPlans"
        size="large"
        class="data-table"
        paginator
        :rows="10"
        responsiveLayout="scroll"
      >
        <Column field="planid" header="Plan Id"></Column>
        <Column header="Plan">
          <template #body="slotProps">
            {{ slotProps.data.membership?.title ?? "-" }}
          </template>
        </Column>

        <Column header="Purchased Date">
          <template #body="slotProps">
            {{ new Date(slotProps.data.createdAt).toLocaleDateString("en-GB") }}
          </template>
        </Column>

        <Column header="Plan Valid Till">
          <template #body="slotProps">
            {{
              slotProps.data.createdAt
                ? getPlanValidTill(slotProps.data.createdAt)
                : "-"
            }}
          </template>
        </Column>

        <Column header="Status">
          <template #body="slotProps">
            <span :class="['status-badge', slotProps.data.status]">
              {{ getStatusLabel(slotProps.data.status) }}
            </span>
          </template>
        </Column>

        <template #empty>
          <div style="text-align: center; padding: 1rem; color: #666">
            No data found
          </div>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      planList: [],
      filteredPlans: [],
      searchQuery: "",
      token: this.$store.state.userToken,
    };
  },
  created() {
    this.getPlans();
  },
  methods: {
    getPlanValidTill(createdAt) {
      if (!createdAt) return "-";
      const date = new Date(createdAt);
      date.setMonth(date.getMonth() + 1); // Add 1 month
      return date.toLocaleDateString("en-GB"); // Format as DD/MM/YYYY
    },
    getStatusLabel(status) {
      const statusMap = {
        inprocess: "Upcoming",
        confirmed: "Completed",
        rejected: "Cancelled",
        expired: "Expired",
      };
      return statusMap[status] || status;
    },
    async getPlans() {
      try {
        const token =
          this.$store.state.userToken || localStorage.getItem("userToken");

        const response = await axios.get(
          `${process.env.VUE_APP_API_URL}purchaseplan/get/user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (Array.isArray(response.data.data)) {
          this.planList = response.data.data;
          this.filteredPlans = [...this.planList];
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to fetch plans",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching plans",
          life: 3000,
        });
        console.error("Error fetching plans:", error);
      }
    },
  },
};
</script>
<style scoped>
.booking-container {
  color: white;
  min-height: 100vh;
  /* padding: 24px; nirmal */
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
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
.data-table {
  background-color: black !important;
  color: #fff !important;
  width: 100%;
}

:deep(.data-table .p-datatable-wrapper) {
  background-color: black !important;
  color: #fff !important;
}

:deep(.data-table .p-datatable-thead > tr > th) {
  background-color: #1e1e25 !important;
  color: #fff !important;
  border: none !important;
}

:deep(.data-table .p-datatable-tbody > tr > td) {
  background-color: black !important;
  color: #fff !important;
  border-bottom: 1px solid #333 !important;
}

:deep(.data-table .p-datatable-tbody > tr:hover) {
  background-color: #1a1a1a !important;
}

:deep(.p-paginator) {
  background-color: black !important;
}
.headrborder {
  border-bottom: 1px solid #444;
}
.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.9em;
  text-transform: capitalize;
}

.status-badge.inprocess {
  background: #f0ad4e;
  color: #fff;
}

.status-badge.expired {
  background: #dc3545;
  color: #fff;
}

.status-badge.confirmed {
  background: #28a745;
  color: #fff;
}

.status-badge.rejected {
  background: #dc3545;
  color: #fff;
}
</style>
