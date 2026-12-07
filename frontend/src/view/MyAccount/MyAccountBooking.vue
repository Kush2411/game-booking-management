<template>
  <div class="booking-container">
    <div class="header headrborder mb-3">
      <h1 class="title mb-3">Booking History</h1>
      <!-- <Button class="book-slot-btn">
        <a
          href="javascript:void(0)"
          class="nav-link"
          @click="scrollToSection('games')"
          >Book Slot
        </a></Button
      > -->
      <Button class="book-slot-btn" @click="scrollToSection('games')">
        Book Slot
      </Button>
    </div>

    <div class="tabs headrborder">
      <Button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['tab-btn', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
        class="mb-3"
      >
        {{ tab.label }}
      </Button>
    </div>

    <div class="content">
      <DataTable
        :value="filteredBookings"
        size="large"
        class="data-table"
        paginator
        :rows="10"
        responsiveLayout="scroll"
      >
        <Column field="bookingid" header="Booking Id"></Column>
        <Column header="Game">
          <template #body="slotProps">
            {{ slotProps.data.game?.name ?? "-" }}
          </template>
        </Column>
        <Column field="startdate" header="Date"></Column>
        <Column field="person" header="Persons"></Column>
        <Column header="Slots">
          <template #body="slotProps">
            <div>
              <span
                v-for="(slot, index) in slotProps.data.slots"
                :key="index"
                class="block"
              >
                {{ slot.starttime }} - {{ slot.endtime }}
              </span>
            </div>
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
          <div style="text-align: center; padding: 1rem; color: #9ca3af">
            No Bookings Found
          </div>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Button from "primevue/button";

export default {
  name: "BookingHistory",
  components: {
    DataTable,
    Column,
    Button,
  },
  data() {
    return {
      activeTab: "inprocess",
      tabs: [
        { id: "inprocess", label: "In Process" },
        { id: "confirmed", label: "Confirmed" },
        { id: "rejected", label: "Rejected" },
      ],
      bookingList: [],
      filteredBookings: [],
    };
  },
  created() {
    this.getBookings();
  },
  watch: {
    activeTab() {
      this.filterBookings();
    },
  },
  methods: {
    getStatusLabel(status) {
      const statusMap = {
        inprocess: "Upcoming",
        confirmed: "Completed",
        rejected: "Cancelled",
      };
      return statusMap[status] || status;
    },
    async getBookings() {
      try {
        const token =
          this.$store?.state?.userToken || localStorage.getItem("userToken");

        const response = await axios.get(
          `${process.env.VUE_APP_API_URL}booking/get/user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (Array.isArray(response.data.data)) {
          this.bookingList = response.data.data;
          this.filterBookings();
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to fetch bookings",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching bookings",
          life: 3000,
        });
        console.error("Error fetching bookings:", error);
      }
    },
    filterBookings() {
      if (this.activeTab === "inprocess") {
        this.filteredBookings = this.bookingList.filter(
          (booking) => booking.status.toLowerCase() === "inprocess"
        );
      } else if (this.activeTab === "confirmed") {
        this.filteredBookings = this.bookingList.filter(
          (booking) => booking.status.toLowerCase() === "confirmed"
        );
      } else if (this.activeTab === "rejected") {
        this.filteredBookings = this.bookingList.filter(
          (booking) => booking.status.toLowerCase() === "rejected"
        );
      }
    },
    // scrollToSection(sectionId) {
    //   if (this.$route.path !== "/Home") {
    //     this.$router.push({ path: "/Home", hash: `#${sectionId}` });
    //   } else {
    //     const el = document.getElementById(sectionId);
    //     if (el) {
    //       el.scrollIntoView({ behavior: "smooth" });
    //     }
    //   }
    // },
    scrollToSection(sectionId) {
      if (this.$route.path !== "/Home") {
        this.$router.push({ path: "/Home", hash: `#${sectionId}` }).then(() => {
          this.$nextTick(() => {
            const el = document.getElementById(sectionId);
            if (el) {
              el.scrollIntoView({ behavior: "smooth" });
            }
          });
        });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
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
  flex-wrap: wrap;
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
  flex: 1;
}

.book-slot-btn {
  background-color: #e50914;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.book-slot-btn:hover {
  background-color: #e50914 !important;
  border-color: #e50914 !important;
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
  margin-bottom: 5px;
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

.content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.no-bookings {
  color: #9ca3af;
  font-size: 16px;
  margin: 0;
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

.status-badge.confirmed {
  background: #28a745;
  color: #fff;
}

.status-badge.rejected {
  background: #dc3545;
  color: #fff;
}

/* Table styles from the first code */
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
.nav-link {
  text-decoration: none;
  color: #fff;
}
@media (max-width: 768px) {
  .header {
    flex-direction: column; /* stack title and button */
    align-items: flex-start;
  }

  .title {
    font-size: 20px;
  }

  .book-slot-btn {
    width: 100%; /* full width button */
    text-align: center;
  }

  .tabs {
    justify-content: center; /* center tabs on mobile */
  }

  .tab-btn {
    flex: 1 1 45%; /* two buttons per row approx */
  }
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
