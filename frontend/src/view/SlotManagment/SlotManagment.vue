<template>
  <div class="main-container">
    <div class="status-bar mb-2">
      <div class="header-title">
        <h2>Slot</h2>
      </div>
    </div>
    <div class="table-container">
      <DataTable :value="slotList" size="large" class="data-table" :rows="10">
        <Column field="starttime" header="Start Time"></Column>
        <Column field="endtime" header="End Time"></Column>
        <Column field="startdate" header="Start Date"></Column>
        <Column field="enddate" header="End Date"></Column>
        <Column field="action" header="Action">
          <template #body="slotProps">
            <Button
              icon="pi pi-pen-to-square"
              class="edit-btn mr-2"
              @click="editBookingSlot(slotProps.data)"
            />
          </template>
        </Column>
      </DataTable>
    </div>
    <Dialog
      v-model:visible="showSlot"
      modal
      :header="dialogHeader"
      :style="{ width: '90%', maxWidth: '425px' }"
      class="login-dialog"
    >
      <div class="dialog-content-wrapper">
        <div class="dialog-form">
          <!-- Start Date -->
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">Start Date</label>
            </div>
            <div class="card">
              <DatePicker
                v-model="vmodel.startdate"
                dateFormat="yy-mm-dd"
                :minDate="new Date()"
                showIcon
                placeholder="Select Start Date"
                class="w-full"
              />
            </div>
          </div>

          <!-- End Date -->
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">End Date</label>
            </div>
            <div class="card">
              <DatePicker
                v-model="vmodel.enddate"
                dateFormat="yy-mm-dd"
                :minDate="new Date()"
                showIcon
                placeholder="Select End Date"
                class="w-full"
              />
            </div>
          </div>

          <!-- Start Time -->
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">Start Time</label>
            </div>
            <div class="card">
              <DatePicker
                v-model="vmodel.starttime"
                timeOnly
                hourFormat="12"
                showIcon
                placeholder="Select Start Time"
                class="w-full"
              />
            </div>
          </div>

          <!-- End Time -->
          <div class="field-wrapper enter-category">
            <div>
              <label class="form-label">End Time</label>
            </div>
            <div class="card">
              <DatePicker
                v-model="vmodel.endtime"
                timeOnly
                hourFormat="12"
                showIcon
                placeholder="Select End Time"
                class="w-full"
              />
            </div>
          </div>

          <!-- Submit -->
          <Button
            type="submit"
            class="save-category dialog-button"
            @click="SaveSlot"
          >
            {{ dialogSubmit }}
          </Button>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
// import { required } from "@vuelidate/validators";

export default {
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      showSlot: false,
      slotList: [],
      vmodel: {
        starttime: "",
        endtime: "",
        startdate: "",
        enddate: "",
      },
      dialogHeader: "Edit Slot",
      dialogSubmit: "Save Slot",
      currentSlotId: null,
    };
  },
//   validations() {
//     return {
//       vmodel: {
//         categoryName: { required },
//         description: { required },
//         cat_person: { required },
//       },
//     };
//   },
  created() {
    this.getBookingSlots();
  },
  methods: {
    editBookingSlot(slot) {
      this.dialogHeader = "Update Slot";
      this.dialogSubmit = "Save";
      this.currentSlotId = slot._id;
      this.getSlotById(slot._id);
      this.showSlot = true;
    },
    async getSlotById(id) {
      try {
        const response = await APIService.get(`bookingslot/get/${id}`);
        if (response.data.success) {
          const slot = response.data.data;
          this.vmodel.startdate = new Date(slot.startdate);
          this.vmodel.enddate = new Date(slot.enddate);
          this.vmodel.starttime = this.parseTime(slot.starttime);
          this.vmodel.endtime = this.parseTime(slot.endtime);
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message || "Failed to fetch slot details",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error fetching slot details:", error);
      }
    },
    parseTime(timeStr) {
      if (!timeStr) return null;
      return new Date(`1970-01-01T${this.convertTo24Hour(timeStr)}:00`);
    },

    convertTo24Hour(timeStr) {
      let [time, modifier] = timeStr.split(" ");
      let [hours, minutes] = time.split(":");

      hours = parseInt(hours, 10);

      if (hours === 12) hours = 0;
      if (modifier === "PM") hours += 12;

      return `${String(hours).padStart(2, "0")}:${minutes}`;
    },
    async SaveSlot() {
      // Prepare the payload
      const payload = {
        startdate: this.formatDate(this.vmodel.startdate),
        enddate: this.formatDate(this.vmodel.enddate),
        starttime: this.formatTime(this.vmodel.starttime),
        endtime: this.formatTime(this.vmodel.endtime),
      };

      console.log(payload);

      try {
        const response = await APIService.put(
          `bookingslot/${this.currentSlotId}`,
          payload
        );

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data.message || "Slot updated successfully",
            life: 3000,
          });
          this.getBookingSlots();
          this.showSlot = false;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message || "Failed to update slot",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error updating slot:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "An error occurred. Please try again.",
          life: 3000,
        });
      }
    },

    formatDate(date) {
      if (!date) return "";
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    formatTime(date) {
      if (!date) return "";
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    },
    async getBookingSlots() {
      try {
        const response = await APIService.get("bookingslot/get");
        if (Array.isArray(response.data.data)) {
          this.slotList = response.data.data.map((slot, index) => ({
            ...slot,
            index,
          }));
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.Message || "Failed to fetch booking slots",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching booking slots",
          life: 3000,
        });
      }
    },
  },
};
</script>

<style scoped>
.dialog-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-weight: 500;
}

.p-inputtext {
  width: 100%;
}

.add-category-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}

:deep(.p-textarea) {
  width: 100% !important;
  resize: none !important;
  height: 6rem !important;
}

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
.p-textarea:enabled:hover {
  border: 1px solid #e0e0df !important;
}
.p-textarea:enabled:focus {
  border: 1px solid #e0e0df !important;
}

.save-category {
  background-color: #e50914 !important;
  border: none !important;
}

.p-button:not(:disabled):hover {
  border: none;
}
.status-bar {
  display: flex;
  background-color: #f9f9f9;
  justify-content: space-between;
  gap: 20px;
}
:deep(.p-datatable-header-cell) {
  background: #f8fafc !important;
}
:deep(.p-datatable-table) {
  border: 1px solid #e4e4e4;
}
.dialog-content-wrapper {
  padding: 10px;
}
.dialog-description {
  font-size: 16px;
  color: #000000;
  font-weight: 400;
  margin-bottom: 15px;
  text-align: center;
}
.dialog-form {
  display: grid;
  width: 100%;
  gap: 10px;
}
.field-wrapper {
  flex: 1 1 100%;
  min-width: 0;
}
.form-label {
  text-align: right;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}
.dialog-button {
  width: 100%;
  margin-top: 16px;
}
.enter-category,
.enter-description {
  display: flex;
  gap: 0.1rem;
  flex-direction: column;
}
.undo-btn {
  background-color: #f59e0b !important;
  border: none !important;
  color: #fff !important;
}
.undo-container {
  display: flex;
  align-items: center;
}
.undo-add-btn {
  display: flex;
  justify-content: center;
  gap: 10px;
}
</style>
