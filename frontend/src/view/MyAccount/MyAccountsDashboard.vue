<template>
  <div class="myacc-page">
    <div class="my-acc">
      <div class="myacc-container">
        <!-- Sidebar -->
        <div class="sidebar">
          <ul class="sidebar-menu">
            <li
              class="sidebar-item"
              :class="{ active: activeSection === 'MyAccDashboard' }"
              @click="setActiveTab('dashboard')"
            >
              <i class="pi pi-home mr-2"></i> Dashboard
            </li>
            <li
              class="sidebar-item"
              :class="{ active: activeSection === 'MyAccountBooking' }"
              @click="setActiveTab('my-booking')"
            >
              <i class="pi pi-book mr-2"></i> My Bookings
            </li>
            <li
              class="sidebar-item"
              :class="{ active: activeSection === 'EditProfile' }"
              @click="setActiveTab('edit-profile')"
            >
              <i class="pi pi-user-edit mr-2"></i> Edit Profile
            </li>
            <li
              class="sidebar-item"
              :class="{ active: activeSection === 'Membership' }"
              @click="setActiveTab('membership')"
            >
              <i class="pi pi-id-card mr-2"></i> My Plan
            </li>
            <li
              class="sidebar-item"
              :class="{ active: activeSection === 'LogOut' }"
              @click="
                activeSection = 'LogOut';
                logout();
              "
            >
              <i class="pi pi-sign-out mr-2"></i> Log Out
            </li>
          </ul>
        </div>

        <!-- Main Content -->
        <div class="main-content">
          <component
            :is="activeSection"
            :key="activeSection + reloadKey"
          ></component>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import APIService from "@/services/api.service";
import MyAccDashboard from "./MyAccDashboard.vue";
import MyAccountBooking from "../MyAccount/MyAccountBooking.vue";
import EditProfile from "../MyAccount/EditProfile.vue";
import Membership from "./MyAccountMembership.vue";

export default {
  components: {
    MyAccDashboard,
    MyAccountBooking,
    EditProfile,
    Membership,
  },
  data() {
    return {
      activeSection: "MyAccDashboard",
      token: this.$store.state.userToken,
      reloadKey: 0,
    };
  },
  created() {
    this.setSectionFromQuery();
  },
  async mounted() {
    const bookingOrderId = localStorage.getItem("payment_orderId");
    if (bookingOrderId) {
      await this.verifyBookingPayment(bookingOrderId);
    }
    const membershipOrderId = localStorage.getItem("membershipOrderId");
    const membershipPlan = JSON.parse(
      localStorage.getItem("membershipPlan") || "{}"
    );
    if (membershipOrderId && membershipPlan?._id) {
      await this.verifyMembershipPayment(membershipOrderId, membershipPlan._id);
    }
  },

  watch: {
    "$route.query.tab": "setSectionFromQuery",
  },
  methods: {
    setActiveTab(tab) {
      if (tab === "dashboard") {
        this.$router.push({ path: "/myaccount" });
      } else {
        this.$router.push({ path: "/myaccount", query: { tab } });
      }
    },
    setSectionFromQuery() {
      const tab = this.$route.query.tab || "dashboard";
      switch (tab) {
        case "dashboard":
          this.activeSection = "MyAccDashboard";
          break;
        case "my-booking":
          this.activeSection = "MyAccountBooking";
          break;
        case "edit-profile":
          this.activeSection = "EditProfile";
          break;
        case "membership":
          this.activeSection = "Membership";
          break;
        default:
          this.activeSection = "MyAccDashboard";
      }
    },
    async verifyBookingPayment(orderId) {
      try {
        const res = await APIService.post("game/verify-payment", { orderId });
        if (res.data.success && res.data.data?.status === "COMPLETED") {
          await this.createBooking(res.data.data);
        } else {
          console.log("Booking payment failed/pending:", res.data.message);
          localStorage.removeItem("payment_orderId");
        }
      } catch (err) {
        console.error("Booking verify error:", err);
        localStorage.removeItem("payment_orderId");
      }
    },
    async createBooking() {
      try {
        const bookingPayload = JSON.parse(
          localStorage.getItem("booking_payload") || "{}"
        );

        const res = await APIService.post("booking/create", bookingPayload);

        if (res.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Booking Successful",
            detail: "Your booking is confirmed!",
            life: 3000,
          });
          this.setActiveTab("my-booking");
          this.reloadKey++;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Booking Failed",
            detail: res.data.message || "Payment done but booking failed",
            life: 3000,
          });
        }
      } catch (err) {
        console.error("Error creating booking:", err);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Could not create booking",
          life: 3000,
        });
      } finally {
        localStorage.removeItem("payment_orderId");
        localStorage.removeItem("booking_payload");
      }
    },
    async verifyMembershipPayment(orderId, membershipId) {
      try {
        const res = await APIService.post("membership/verify-payment", {
          orderId,
        });

        if (res.data.success && res.data.data?.status === "COMPLETED") {
          await this.purchasePlan(membershipId);
        } else {
          console.log("Membership payment failed/pending:", res.data.message);
          localStorage.removeItem("membershipOrderId");
          localStorage.removeItem("membershipPlan");
        }
      } catch (err) {
        console.error("Membership verify error:", err);
        localStorage.removeItem("membershipOrderId");
        localStorage.removeItem("membershipPlan");
      }
    },
    async purchasePlan(membershipId) {
      try {
        const token = this.$store.state.userToken;

        const payload = {
          membership: membershipId,
        };

        const res = await axios.post(
          `${process.env.VUE_APP_API_URL}purchaseplan/create`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (res.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Plan Activated",
            detail: "Your membership has been activated!",
            life: 3000,
          });
          this.setActiveTab("membership");
          this.reloadKey++;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Activation Failed",
            detail: res.data.message || "Purchase plan failed",
            life: 3000,
          });
        }
      } catch (err) {
        console.error("purchasePlan error:", err);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Could not activate membership",
          life: 3000,
        });
      } finally {
        localStorage.removeItem("membershipOrderId");
        localStorage.removeItem("membershipPlan");
      }
    },

    logout() {
      localStorage.removeItem("userToken");
      this.$store.commit("setUserToken", null);
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.myacc-page {
  background: #0e0e0e;
  color: #fff;
  font-family: "Barlow", sans-serif;
  line-height: 1.6;
}

.my-acc {
  min-height: 80vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
  background-color: black;
  margin-top: 90px;
}

.myacc-container {
  color: #ffffff;
  padding: 35px;
  width: 100%;
  font-family: "Barlow", sans-serif;
  border-radius: 8px;
  display: flex;
  gap: 20px;
  min-height: 80vh;
}

.sidebar {
  width: 25%;
  background-color: #1e1e25;
  padding: 20px;
  border-radius: 8px;
}

.sidebar-menu {
  list-style: none;
  padding: 0;
}

.sidebar-item {
  padding: 10px;
  color: #fff;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.sidebar-item.active {
  background-color: #cd2504;
  border-radius: 4px;
}

.sidebar-item:hover {
  background-color: #333;
  border-radius: 4px;
}

.main-content {
  width: 75%;
  padding: 20px;
  background-color: #14141c;
  border-radius: 8px;
}

@media (max-width: 850px) {
  .myacc-container {
    flex-direction: column;
    padding: 0;
  }
  .sidebar {
    width: 100%;
  }
  .main-content {
    width: 100%;
  }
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
  background-color: black !important;
}
:deep(.p-paginator) {
  background-color: black !important;
}
</style>
