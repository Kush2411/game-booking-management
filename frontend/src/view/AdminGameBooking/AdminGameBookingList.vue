<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Game Booking</h2>
      <Button @click="AddGameBooking" class="add-booking-btn"
        >Add Booking</Button
      >
    </div>

    <div class="status-bar">
      <div class="my-2">
        <InputGroup class="search-group">
          <InputGroupAddon>
            <Button
              icon="pi pi-search"
              severity="secondary"
              variant="text"
              class="search-btn"
            />
          </InputGroupAddon>
          <InputText
            v-model="searchQuery"
            @input="filterBookings"
            placeholder="Search"
          />
        </InputGroup>
      </div>
    </div>

    <div class="table-container">
      <DataTable
        :value="filteredBookings"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="bookingid" header="Booking Id"></Column>
        <Column field="name" header="Name"></Column>
        <Column field="phone" header="Phone"></Column>
        <Column field="person" header="Persons"></Column>
        <Column field="startdate" header="Date"></Column>
        <Column header="Game">
          <template #body="slotProps">
            {{ slotProps.data.game?.name ?? "-" }}
          </template>
        </Column>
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
        <!-- <Column field="payment" header="Payment"></Column> -->
        <Column field="screensize" header="Screen Size">
          <template #body="slotProps">
            {{ slotProps.data.screensize ?? "-" }}
          </template>
        </Column>
        <Column field="status" header="Status"></Column>

        <Column field="action" header="Actions">
          <template #body="slotProps">
            <div style="display: flex; gap: 10px">
              <Button
                label="Approve"
                class="approve-btn"
                @click="updateStatus(slotProps.data, 'confirmed')"
              />
              <Button
                label="Reject"
                class="reject-btn"
                @click="updateStatus(slotProps.data, 'rejected')"
              />
            </div>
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
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      bookingList: [],
      filteredBookings: [],
      searchQuery: "",
    };
  },
  created() {
    this.getBookings();
  },
  methods: {
    AddGameBooking() {
      this.$router.push({ name: "AdminGameBookingAdd" });
      window.scrollTo(0, 0);
    },
    editBooking(booking) {
      this.$router.push({
        name: "BookingEdit",
        params: { id: booking._id },
      });
      window.scrollTo(0, 0);
    },
    async deleteBooking(booking) {
      try {
        const response = await APIService.delete(`booking/${booking._id}`);
        if (response.data.success) {
          this.getBookings();
          this.$toast.add({
            severity: "success",
            summary: "Deleted",
            detail: "Booking deleted successfully",
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error deleting booking:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while deleting the booking. Please try again.",
          life: 3000,
        });
      }
    },
    async getBookings() {
      try {
        const response = await APIService.get("booking/get?isadmin=true");
        if (Array.isArray(response.data.data)) {
          // ✅ Show only "inprocess" bookings
          this.bookingList = response.data.data.filter(
            (booking) => booking.status === "inprocess"
          );
          this.filteredBookings = [...this.bookingList];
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
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredBookings = [...this.bookingList];
        return;
      }
      this.filteredBookings = this.bookingList.filter(
        (booking) =>
          (booking.name || "").toLowerCase().includes(query) ||
          (booking.phone || "").toLowerCase().includes(query) ||
          (booking.game?.name || "").toLowerCase().includes(query) ||
          (booking.status || "").toLowerCase().includes(query)
      );
    },
    async updateStatus(booking, newStatus) {
      try {
        const payload = { status: newStatus, active: false };
        const response = await APIService.put(
          `booking/${booking._id}`,
          payload
        );

        if (response.data.success) {
          this.getBookings();
          this.$toast.add({
            severity: "success",
            summary: "Updated",
            detail: `Booking ${newStatus} successfully`,
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error updating booking status:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the booking status. Please try again.",
          life: 3000,
        });
      }
    },
  },
};
</script>

<style scoped>
.header-title {
  display: flex;
  justify-content: space-between;
}
/* ✅ Reuse your same styles */
.search-btn {
  border: none;
}
.edit-btn {
  background-color: #10c55b !important;
  border: none;
}
.delete-btn {
  background-color: #e50914 !important;
  border: none;
}
.status-bar {
  display: flex;
  background-color: #f9f9f9;
  justify-content: space-between;
  gap: 20px;
}
.approve-btn {
  background-color: #10c55b !important;
  color: #fff !important;
  border: none !important;
}

.reject-btn {
  background-color: #e50914 !important;
  color: #fff !important;
  border: none !important;
}
.add-booking-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}
</style>
