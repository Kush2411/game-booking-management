<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Booking History</h2>
    </div>
    <div class="status-bar">
      <div class="mb-2">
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
            @input="filterBooking"
            placeholder="Search"
          />
        </InputGroup>
      </div>
      <div>
        <Button @click="AddBooking" class="add-booking-btn">Add Booking</Button>
      </div>
    </div>
    <div class="table-container">
      <DataTable
        :value="filteredBooking"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="name" header="User Name"></Column>
        <Column field="startdate" header="Start Date"></Column>
        <Column field="starttime" header="Start Time"></Column>
        <Column field="game.name" header="Game"></Column>
        <Column field="payment" header="Payment Status"></Column>
        <Column field="variants" header="Variant"></Column>
      </DataTable>
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      searchQuery: "",
      bookingList: [],
      filteredBooking: [],
    };
  },
  created() {
    this.getBooking();
    this.filterBooking();
  },
  methods: {
    AddBooking() {
      this.$router.push({ name: "GameBooking" });
      window.scrollTo(0, 0);
    },
    filterBooking() {
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredBooking = [...this.bookingList];
        return;
      }

      this.filteredBooking = this.bookingList.filter((user) =>
        (user.name || "").toLowerCase().includes(query)
      );
    },
    async getBooking() {
      try {
        const response = await APIService.get("booking/get");

        if (Array.isArray(response.data.data)) {
          // Store response.data directly as an array
          this.bookingList = response.data.data.map((category, index) => ({
            ...category,
            index, // Add numeric index for DataTable
          }));
          this.filteredBooking = this.bookingList; // Keep filteredBooking as array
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
        console.error("Error fetching category details:", error);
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

.add-booking-btn {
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
</style>
