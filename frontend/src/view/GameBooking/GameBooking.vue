<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Game Booking</h2>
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
      <div v-if="showUndoButton" class="undo-container my-2">
        <Button
          :label="undoAction === 'reject' ? 'Undo Reject' : 'Undo Approve'"
          class="undo-btn"
          @click="undoAction === 'reject' ? undoReject(rejectedBookingId) : undoApprove(approvedBookingId)"
        />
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
                @click="approveBooking(slotProps.data)"
              />
              <Button
                label="Reject"
                class="reject-btn"
                @click="rejectBooking(slotProps.data)"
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
      rejectedBookings: new Map(), // Store rejected bookings for undo
      approvedBookings: new Map(), // Store approved bookings for undo
      undoTimeouts: new Map(), // Store timeout references
      showUndoButton: false, // Control visibility of undo button
      rejectedBookingId: null, // Track the currently rejected booking
      approvedBookingId: null, // Track the currently approved booking
      undoAction: null, // Track whether undo is for 'reject' or 'approve'
    };
  },
  created() {
    this.getBookings();
  },
  methods: {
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
        const response = await APIService.get("booking/get");
        if (Array.isArray(response.data.data)) {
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
        console.error("Error fetching bookings:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching bookings",
          life: 3000,
        });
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
          await this.getBookings();
          return true;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
          return false;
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
        return false;
      }
    },
    async rejectBooking(booking) {
      try {
        // Clear any existing approved booking undo state
        this.approvedBookingId = null;
        this.approvedBookings.delete(booking._id);
        const existingTimeout = this.undoTimeouts.get(booking._id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
          this.undoTimeouts.delete(booking._id);
        }

        // Store the original booking data
        this.rejectedBookings.set(booking._id, { ...booking });
        this.rejectedBookingId = booking._id;
        this.undoAction = 'reject';
        console.log("Stored rejected booking:", booking._id);

        // Update status to rejected
        const success = await this.updateStatus(booking, 'rejected');
        if (!success) {
          this.rejectedBookings.delete(booking._id);
          this.rejectedBookingId = null;
          this.undoAction = null;
          return;
        }

        // Show toast notification
        const toastId = Date.now();
        this.$toast.add({
          severity: "warn",
          summary: "Booking Rejected",
          detail: "Booking has been rejected. Use the Undo button to revert.",
          life: 20000,
        });

        // Show undo button
        this.showUndoButton = true;

        // Set timeout to hide undo button and clear rejected booking
        const timeoutId = setTimeout(() => {
          this.showUndoButton = false;
          this.rejectedBookings.delete(booking._id);
          this.undoTimeouts.delete(booking._id);
          this.rejectedBookingId = null;
          this.undoAction = null;
          this.$toast.remove(toastId);
          console.log("Cleared rejected booking:", booking._id);
        }, 20000);

        this.undoTimeouts.set(booking._id, timeoutId);
      } catch (error) {
        console.error("Error in rejectBooking:", error);
        this.rejectedBookings.delete(booking._id);
        this.rejectedBookingId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to reject booking. Please try again.",
          life: 3000,
        });
      }
    },
    async approveBooking(booking) {
      try {
        // Clear any existing rejected booking undo state
        this.rejectedBookingId = null;
        this.rejectedBookings.delete(booking._id);
        const existingTimeout = this.undoTimeouts.get(booking._id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
          this.undoTimeouts.delete(booking._id);
        }

        // Store the original booking data
        this.approvedBookings.set(booking._id, { ...booking });
        this.approvedBookingId = booking._id;
        this.undoAction = 'approve';
        console.log("Stored approved booking:", booking._id);

        // Update status to confirmed
        const success = await this.updateStatus(booking, 'confirmed');
        if (!success) {
          this.approvedBookings.delete(booking._id);
          this.approvedBookingId = null;
          this.undoAction = null;
          return;
        }

        // Show toast notification
        const toastId = Date.now();
        this.$toast.add({
          severity: "warn",
          summary: "Booking Approved",
          detail: "Booking has been approved. Use the Undo button to revert.",
          life: 20000,
        });

        // Show undo button
        this.showUndoButton = true;

        // Set timeout to hide undo button and clear approved booking
        const timeoutId = setTimeout(() => {
          this.showUndoButton = false;
          this.approvedBookings.delete(booking._id);
          this.undoTimeouts.delete(booking._id);
          this.approvedBookingId = null;
          this.undoAction = null;
          this.$toast.remove(toastId);
          console.log("Cleared approved booking:", booking._id);
        }, 20000);

        this.undoTimeouts.set(booking._id, timeoutId);
      } catch (error) {
        console.error("Error in approveBooking:", error);
        this.approvedBookings.delete(booking._id);
        this.approvedBookingId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to approve booking. Please try again.",
          life: 3000,
        });
      }
    },
    async undoReject(bookingId) {
      try {
        const booking = this.rejectedBookings.get(bookingId);
        if (!booking) {
          console.warn("No booking found for undo reject:", bookingId);
          this.showUndoButton = false;
          this.rejectedBookingId = null;
          this.undoAction = null;
          return;
        }

        // Clear the timeout
        const timeoutId = this.undoTimeouts.get(bookingId);
        if (timeoutId) {
          clearTimeout(timeoutId);
          this.undoTimeouts.delete(bookingId);
        }

        // Hide undo button
        this.showUndoButton = false;
        this.rejectedBookingId = null;
        this.undoAction = null;

        // Restore the original status (inprocess)
        const success = await this.updateStatus(booking, 'inprocess');
        if (success) {
          this.rejectedBookings.delete(bookingId);
          this.$toast.add({
            severity: "success",
            summary: "Undo Successful",
            detail: "Booking rejection has been undone",
            life: 3000,
          });
          console.log("Undo reject successful for booking:", bookingId);
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Undo Failed",
            detail: "Failed to undo booking rejection",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error in undoReject:", error);
        this.showUndoButton = false;
        this.rejectedBookingId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to undo booking rejection. Please try again.",
          life: 3000,
        });
      }
    },
    async undoApprove(bookingId) {
      try {
        const booking = this.approvedBookings.get(bookingId);
        if (!booking) {
          console.warn("No booking found for undo approve:", bookingId);
          this.showUndoButton = false;
          this.approvedBookingId = null;
          this.undoAction = null;
          return;
        }

        // Clear the timeout
        const timeoutId = this.undoTimeouts.get(bookingId);
        if (timeoutId) {
          clearTimeout(timeoutId);
          this.undoTimeouts.delete(bookingId);
        }

        // Hide undo button
        this.showUndoButton = false;
        this.approvedBookingId = null;
        this.undoAction = null;

        // Restore the original status (inprocess)
        const success = await this.updateStatus(booking, 'inprocess');
        if (success) {
          this.approvedBookings.delete(bookingId);
          this.$toast.add({
            severity: "success",
            summary: "Undo Successful",
            detail: "Booking approval has been undone",
            life: 3000,
          });
          console.log("Undo approve successful for booking:", bookingId);
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Undo Failed",
            detail: "Failed to undo booking approval",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error in undoApprove:", error);
        this.showUndoButton = false;
        this.approvedBookingId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to undo booking approval. Please try again.",
          life: 3000,
        });
      }
    },
  },
};
</script>

<style scoped>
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
  align-items: center;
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
.undo-btn {
  background-color: #ffa500 !important;
  color: #fff !important;
  border: none !important;
}
.undo-container {
  display: flex;
  align-items: center;
}
</style>