<template>
  <div class="mybooking-page">
    <!-- Header -->

    <!-- Privacy policy content -->
    <div class="my-booking">
      <div class="mybooking-container">
        <h1>My Booking</h1>
        <div class="table-container">
          <DataTable :value="filteredBookings" size="large" class="data-table" paginator :rows="10"
            responsiveLayout="scroll">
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
                  <span v-for="(slot, index) in slotProps.data.slots" :key="index" class="block">
                    {{ slot.starttime }} - {{ slot.endtime }}
                  </span>
                </div>
              </template>
            </Column>
            <Column header="Status">
              <template #body="slotProps">
                <span :class="['status-badge', slotProps.data.status]">
                  {{ slotProps.data.status }}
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
    </div>

    <!-- Footer -->
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      bookingList: [],
      filteredBookings: [],
      searchQuery: "",
      token: this.$store.state.userToken,
    };
  },
  created() {
    this.getBookings();
  },
  methods: {
    async getBookings() {
      try {
        const token =
          this.$store.state.userToken || localStorage.getItem("userToken");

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
  },
};
</script>

<style scoped>
/* --- Your existing CSS remains unchanged --- */
.mybooking-page {
  background: #0e0e0e;
  color: #fff;
  font-family: "Barlow", sans-serif;
  line-height: 1.6;
}

/* Header Styles */
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: #303030;
}

.navbar {
  padding: 15px 0;
}

.nav-container {
  /* max-width: 1280px; */
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 18px;
}

.logo-text {
  font-family: "Barlow", sans-serif;
  font-size: 30px;
  font-weight: 400;
  color: #fff;
}

.nav-menu {
  display: flex;
  list-style: none;
  gap: 40px;
  align-items: center;
  margin-left: auto;
}

.username {
  font-family: "Barlow", sans-serif;
}

.nav-item {
  position: relative;
  cursor: pointer;
}

.nav-link {
  color: #fff;
  text-decoration: none;
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 0.72px;
  text-transform: uppercase;
  transition: color 0.3s ease;
}

.nav-item.active .nav-link {
  color: #cd2504;
}

.nav-item.active .nav-underline {
  height: 1px;
  background: #cd2504;
  border-radius: 20px;
  margin-top: 3px;
}

.nav-link:hover {
  color: #cd2504;
}

.profile-section {
  margin-left: auto;
  position: relative;
}

.profile-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
}

.profile-btn {
  border: none;
  box-shadow: none;
}

@media (max-width: 991px) {
  .nav-container {
    padding: 0 40px;
  }

  .nav-menu {
    gap: 20px;
  }

  .nav-link {
    font-size: 14px;
  }
}

@media (max-width: 640px) {
  .nav-container {
    padding: 0 20px;
    flex-direction: column;
    height: auto;
    /* gap: 20px; */
  }

  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px;
  }
}

.my-booking {
  min-height: 80vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
  background-color: black;
  margin-top: 90px;
}

/* .mybooking-container {
  background-color: #14141c;
  color: #ffffff;
  padding: 35px;
  max-width: 1000px;
  margin: 0 auto;
  font-family: "Barlow", sans-serif;
  border-radius: 8px;
} */
.mybooking-container {
  /* background-color: #14141c; */
  color: #ffffff;
  padding: 35px;
  width: 90%;
  /* ✅ Take 90% of the screen */
  margin: 0 5%;
  /* ✅ 5% left and right margin */
  font-family: "Barlow", sans-serif;
  border-radius: 8px;
}

h1 {
  font-size: 2em;
  margin-bottom: 10px;
  text-align: center;
}

.privacy-list {
  list-style-type: none;
  padding-left: 0;
  counter-reset: section;
}

.privacy-list li {
  position: relative;
  margin-bottom: 20px;
  padding-left: 35px;
}

.privacy-list li::before {
  counter-increment: section;
  content: counter(section) ".";
  position: absolute;
  left: 0;
  font-size: 1.5em;
  color: #ffffff;
  min-width: 20px;
  text-align: right;
}

.sub-list {
  list-style-type: none;
  padding-left: 25px;
  counter-reset: subsection;
}

.sub-list li {
  position: relative;
  padding-left: 30px;
}

.sub-list li::before {
  counter-increment: subsection;
  content: counter(section) "." counter(subsection) " ";
  position: absolute;
  left: -10px;
  font-size: 1.2em;
  color: #ffffff;
  min-width: 30px;
  text-align: right;
}

.info-list,
.contact-list {
  list-style-type: disc;
  padding-left: 20px;
  margin-top: 10px;
}

.info-list li,
.contact-list li {
  margin-bottom: 10px;
  padding-left: 0;
  line-height: 1.5;
}

.info-list li::before,
.contact-list li::before {
  content: none;
}

h2 {
  font-size: 1.5em;
  margin-bottom: 10px;
  /* margin-left: 10px; */
}

h3 {
  font-size: 1.2em;
  margin-bottom: 5px;
}

p {
  font-size: 1em;
  line-height: 1.5;
  margin-bottom: 15px;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 80px;
}

@media (max-width: 1200px) {
  .container {
    padding: 0 40px;
  }
}

@media (max-width: 640px) {
  .container {
    padding: 0 20px;
  }
  .mybooking-container {
  padding: 0px;
}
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

.custom-datatable .p-datatable-wrapper {
  background-color: #14141c !important;
  /* ✅ Set background color */
  color: #fff;
  /* Optional: text color */
}

.custom-datatable .p-datatable-thead>tr>th {
  background-color: #1e1e25;
  /* Optional: slightly different header color */
  color: #fff;
}

.custom-datatable .p-datatable-tbody>tr>td {
  background-color: #14141c;
  /* Body rows */
  color: #fff;
}
/*  Force DataTable background red */
:deep(.data-table .p-datatable-wrapper) {
  background-color: black !important;
  color: #fff !important;
}

/* Table header */
:deep(.data-table .p-datatable-thead > tr > th) {
  background-color: #1e1e25 !important;
  color: #fff !important;
  border: none !important;
}

/* Table body rows */
:deep(.data-table .p-datatable-tbody > tr > td) {
  background-color: black !important; /* same as wrapper */
  color: #fff !important;
  border-bottom: 1px solid #333 !important;
}

/* Row hover */
:deep(.data-table .p-datatable-tbody > tr:hover) {
  background-color: black !important; /* darker red */
}
:deep(.p-paginator){
  background-color: black !important;
}
</style>
