<!-- eslint-disable -->
<template>
  <div class="main-container">
    <!-- Welcome banner -->
    <div class="my-4 flex justify-content-end">
      <Button @click="Booking" class="booking-btn">Booking</Button>
    </div>
    <div class="welcome-card">
      <div class="welcome-left">
        <div class="welcome-title">Welcome back!</div>
        <div class="welcome-sub">
          Managing <b>Location 1</b> • {{ currentDate }}
        </div>
      </div>
      <div class="welcome-right">
        <div class="revenue-label">TODAY'S REVENUE</div>
        <div class="revenue-value">
          ₹{{ formatNumber(vmodel.total_revenue) }}
        </div>
        <div class="revenue-sub">{{ vmodel.amount_growth }} from yesterday</div>
      </div>
    </div>

    <!-- Stat cards -->
    <div class="sub-box-container">
      <div class="sub-box">
        <div class="stat-box">
          <div class="inner-box">
            <span class="sub-label">Today Booking</span>
            <span class="icon-pill"><i class="pi pi-ticket"></i></span>
          </div>
          <div class="mt-2 mb-2">
            <span class="inner-big-font mr-1">{{ vmodel.total_bookings }}</span>
          </div>
          <div>
            <span :class="getGrowthClass(vmodel.booking_growth)">
              {{ vmodel.booking_growth }} from yesterday
            </span>
          </div>
        </div>
      </div>

      <div class="sub-box">
        <div class="stat-box">
          <div class="inner-box">
            <span class="sub-label">Total Customers</span>
            <span class="icon-pill"><i class="pi pi-users"></i></span>
          </div>
          <div class="mt-2 mb-2">
            <span class="inner-big-font mr-1">{{
              vmodel.total_astrologers
            }}</span>
          </div>
        </div>
      </div>

      <div class="sub-box">
        <div class="stat-box">
          <div class="inner-box">
            <span class="sub-label">Revenue Today</span>
            <span class="icon-pill"><i class="pi pi-wallet"></i></span>
          </div>
          <div class="mt-2 mb-2">
            <span class="inner-big-font mr-1"
              >₹{{ formatNumber(vmodel.total_revenue) }}</span
            >
          </div>
          <div>
            <span :class="getGrowthClass(vmodel.amount_growth)">
              {{ vmodel.amount_growth }} from yesterday
            </span>
          </div>
        </div>
      </div>

      <!-- <div class="sub-box">
        <div class="stat-box">
          <div class="inner-box">
            <span class="sub-label">Avg. Occupancy</span>
            <span class="icon-pill"><i class="pi pi-chart-line"></i></span>
          </div>
          <div class="mt-2 mb-2">
            <span class="inner-big-font mr-1"
              >{{ vmodel.total_bookings }}%</span
            >
          </div>
          <div>
            <span class="increase-text">+3% from yesterday</span>
          </div>
        </div>
      </div> -->
    </div>

    <!-- Lower panels -->
    <div class="grid-panels mb-3">
      <div class="panel">
        <div class="panel-header">
          <div class="panel-title">
            <span class="icon-circle"><i class="pi pi-desktop"></i></span>
            <span>Games Status</span>
          </div>
        </div>
        <div class="list">
          <div v-for="(game, idx) in gamesStatus" :key="idx" class="list-item">
            <div class="left">
              <div class="name-group">
                <div class="name">{{ game.name }}</div>
              </div>
            </div>
            <div class="right">
              <span class="amount">₹{{ formatNumber(game.totalRevenue) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <div class="panel-title">
            <span class="icon-circle"><i class="pi pi-calendar"></i></span>
            <span>Today Booking</span>
          </div>
        </div>
        <div class="list">
          <div
            v-for="(ticket, idx) in recentTickets"
            :key="idx"
            class="list-item"
          >
            <div class="left">
              <div class="name-group-ticket">
                <div class="name">{{ ticket.name }}</div>
                <div class="muted">
                  Total Booked: <strong>{{ ticket.booking_length }} </strong>
                </div>
              </div>
            </div>
            <div class="right">
              <Button
                icon="pi pi-eye"
                class="view-btn"
                severity="info"
                @click="viewReward(ticket)"
              />
            </div>
          </div>
        </div>
        <Dialog
          v-model:visible="showViewDialog"
          modal
          header="Booking Details"
          :style="{ width: '95%', maxWidth: '800px' }"
          class="login-dialog"
        >
          <div v-if="dashboardDetails">
            <div class="details-container">
              <div class="left-details">
                <p><strong>Name:</strong> {{ dashboardDetails.name }}</p>
                <p>
                  <strong>Email:</strong> {{ dashboardDetails.email || "-" }}
                </p>
                <p>
                  <strong>Phone:</strong> {{ dashboardDetails.phone || "-" }}
                </p>
              </div>

              <div class="right-details">
                <p>
                  <strong>Total Bookings:</strong>
                  {{ dashboardDetails.bookings?.length || 0 }}
                </p>
                <p>
                  <strong>Total Slots:</strong>
                  {{
                    dashboardDetails.bookings?.reduce(
                      (a, b) => a + (b.slots?.length || 0),
                      0
                    ) || 0
                  }}
                </p>
                <p>
                  <strong>Total Price:</strong> ₹{{
                    formatNumber(
                      dashboardDetails.bookings?.reduce(
                        (a, b) => a + Number(b.price || 0),
                        0
                      )
                    )
                  }}
                </p>
              </div>
            </div>

            <!-- Bookings Table -->
            <h3 class="mt-3">Booked slots</h3>
            <DataTable
              :value="dashboardDetails.bookings"
              size="small"
              class="data-table"
            >
              <!-- Booking ID -->
              <Column header="Booking ID">
                <template #body="slotProps">
                  {{ slotProps.data.bookingId }}
                </template>
              </Column>

              <!-- Game -->
              <Column header="Game">
                <template #body="slotProps">
                  {{ slotProps.data.gameName || "-" }}
                </template>
              </Column>

              <!-- Price -->
              <Column header="Price">
                <template #body="slotProps">
                  ₹{{ formatNumber(slotProps.data.price) }}
                </template>
              </Column>

              <!-- Slots (list all slots in one booking) -->
              <Column header="Slots">
                <template #body="slotProps">
                  <ul style="padding-left: 18px; margin: 0">
                    <li v-for="(s, i) in slotProps.data.slots" :key="i">
                      {{ s.starttime }} - {{ s.endtime }}
                    </li>
                  </ul>
                </template>
              </Column>
            </DataTable>
          </div>

          <div v-else>
            <p>Loading...</p>
          </div>
        </Dialog>
      </div>
    </div>
  </div>
</template>
<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      vmodel: {
        total_bookings: 0,
        amount_growth: 0,
        booking_growth: 0,
        total_revenue: 0,
        total_users: 0,
        total_astrologers: 0,
      },
      gamesStatus: [],
      recentTickets: [],
      dashboardDetails: null,
      showViewDialog: false,
      refreshIntervalId: null,
    };
  },
  computed: {
    currentDate() {
      const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      };
      return new Date().toLocaleDateString(undefined, options);
    },
  },
  methods: {
    Booking() {
      this.$router.push({ name: "GameBooking" });
      window.scrollTo(0, 0);
    },
    formatNumber(value) {
      try {
        return new Intl.NumberFormat("en-IN").format(value);
      } catch (_) {
        return value;
      }
    },
    async fetchDashboardData() {
      try {
        const today = new Date().toISOString().split("T")[0];
        const response = await APIService.get(
          `user/get/dashboard?startdate=${today}`
        );

        if (response.data.success) {
          const data = response.data;

          this.vmodel.total_bookings = data.totalBookingToday;
          this.vmodel.amount_growth = data.amountGrowth;
          this.vmodel.booking_growth = data.bookingGrowth;
          this.vmodel.total_revenue = data.totalAmount;
          this.vmodel.total_astrologers = data.totalCustomer;

          this.gamesStatus = data.categoryRevenue || [];
          this.recentTickets = data.recentTicket || [];
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    },
    viewReward(user) {
      this.dashboardDetails = user;
      this.showViewDialog = true;
    },
    getGrowthClass(value) {
      if (!value) return "";
      return value.toString().trim().startsWith("-")
        ? "decrease-text"
        : "increase-text";
    },
    getGrowthIcon(value) {
      if (!value) return "";
      return value.toString().trim().startsWith("-")
        ? "pi pi-arrow-down"
        : "pi pi-arrow-up";
    },
  },
  mounted() {
    this.fetchDashboardData();
    this.refreshIntervalId = setInterval(() => {
      this.fetchDashboardData();
    }, 3600000);
  },
  beforeUnmount() {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
    }
  },
};
</script>

<style scoped>
:deep(.p-datatable-tbody > tr > td) {
  border: none;
  width: 230px;
}
.primary {
  background-color: #fd672c;
  border: 1px solid #fd672c;
  color: #ffffff;
  font-size: 1rem;
  font-weight: bold;
}

.primary:hover {
  background-color: #fd672c;
  border-color: #fd672c;
  color: #ffffff;
  font-size: 1rem;
  font-weight: bold;
}
.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sub-label {
  font-size: 14px;
  font-weight: 600;
  color: #191818;
}

.inner-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.inner-big-font {
  font-size: 32px;
  font-weight: 700;
  color: #000000;
}

.inner-small-font {
  font-size: 24px;
  font-weight: 700;
}

.sub-box-container {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.sub-box {
  flex: 0 0 calc(25% - 15px);
  min-width: 250px;
  height: 140px;
  background: white;
  border-radius: 8px;
  padding: 15px;
  box-sizing: border-box;
}

.sub-box:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 5px rgba(0, 0, 0, 0.1);
}
.p-chart {
  display: block;
  box-sizing: border-box;
  height: 330px;
}
.main-chart-block {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 15px;
}
.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.stat-box p {
  font-size: 20px;
  margin: 0;
}

.increase-text {
  font-size: 14px;
  color: #0dbc0d;
}

.decrease-text {
  font-size: 14px;
  color: #e50914;
}

.percentage-container {
  background: #6698f9;
  color: #ffffff;
  border-radius: 4px;
  padding: 3px;
  font-size: 14px;
}

.name-link {
  color: #334155;
  text-decoration: none;
}

.name-link:hover {
  color: #fd672c;
  text-decoration: underline;
}

@media (max-width: 768px) {
  .sub-box {
    flex: 1 1 calc(50% - 10px);
  }
}

@media (max-width: 480px) {
  .sub-box {
    flex: 1 1 100%;
  }
}

.welcome-card {
  background: linear-gradient(
    90deg,
    rgba(186, 0, 0, 1) 0%,
    rgba(179, 0, 0, 1) 25%,
    rgba(89, 0, 0, 1) 98%
  );
  color: #ffffff;
  border-radius: 12px;
  padding: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.welcome-title {
  font-size: 28px;
  font-weight: 800;
}

.welcome-sub {
  margin-top: 6px;
  font-size: 14px;
  font-weight: 300;
}

.welcome-right {
  display: grid;
  gap: 5px;
}

.revenue-label {
  font-size: 12px;
  letter-spacing: 0.5px;
  text-align: right;
  opacity: 0.85;
}

.revenue-value {
  font-size: 36px;
  font-weight: 900;
  line-height: 1.1;
  margin-top: 6px;
}

.revenue-sub {
  font-size: 12px;
  text-align: right;
  opacity: 0.9;
}

@media (max-width: 768px) {
  .welcome-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 20px;
  }

  .welcome-left {
    text-align: left;
  }

  .welcome-right {
    width: 100%;
    text-align: left;
  }

  .revenue-label {
    text-align: left;
  }

  .revenue-value {
    font-size: 28px;
  }

  .revenue-sub {
    text-align: left;
    font-size: 12px;
  }

  .welcome-title {
    font-size: 24px;
  }

  .welcome-sub {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .welcome-card {
    padding: 16px;
  }

  .welcome-title {
    font-size: 20px;
  }

  .welcome-sub {
    font-size: 11px;
  }

  .revenue-value {
    font-size: 24px;
  }

  .revenue-label,
  .revenue-sub {
    font-size: 11px;
  }
}

.icon-pill {
  background: #f3f4f6;
  color: #111827;
  border-radius: 10px;
  padding: 6px 10px;
}

.grid-panels {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

.panel {
  background: #ffffff;
  border-radius: 8px;
  padding: 16px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
  margin-top: 5px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
}

.icon-circle {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #ffe9e9;
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;
}

.view-all {
  background: #f3f4f6;
  border: none;
  color: #111827;
  border-radius: 10px;
  padding: 6px 12px;
  cursor: pointer;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border: 1px solid #f3f4f6;
  border-radius: 10px;
}

.list-item .left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.name {
  font-weight: 700;
}

.name-group {
  display: flex;
  flex-direction: column;
}

.name-group-ticket {
  display: flex;
  flex-direction: column;
  align-items: start;
}

.name-group-status {
  display: flex;
  flex-direction: column;
  align-items: end;
}

.muted {
  font-size: 12px;
  color: #6b7280;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 9999px;
}

.status-dot.success {
  background: #34d399;
}
.status-dot.warning {
  background: #f59e0b;
}

.right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.badge {
  padding: 6px 10px;
  border-radius: 10px;
  font-size: 12px;
  text-transform: lowercase;
}

.badge-active {
  background: #111827;
  color: white;
}
.badge-completed {
  background: #e5e7eb;
  color: #111827;
}
.badge-partial {
  background: #fef3c7;
  color: #92400e;
}
.badge-maintenance {
  background: #e5e7eb;
  color: #111827;
}

.amount {
  font-weight: 700;
}

.time {
  font-size: 12px;
  color: #6b7280;
}

@media (max-width: 1024px) {
  .grid-panels {
    grid-template-columns: 1fr;
  }
}

.booking-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}

.details-container {
  display: flex;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 16px;
}

.left-details,
.right-details {
  flex: 1;
}
</style>