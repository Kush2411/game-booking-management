<template>
  <div class="membership-page">
    <!-- Header -->

    <!-- Privacy policy content -->
    <div class="privacy-policy">
      <div class="privacy-container">
        <h1>OUR PLANS</h1>
      </div>
      <div v-if="showBookingDetails">
        <div class="booking-container">
          <!-- Left: Game Details -->
          <div class="game-details-card">
            <h2 class="card-title">{{ selectedPlan.title }}</h2>
            <div
              class="detail-row"
              v-for="(feature, i) in selectedPlan.description"
              :key="i"
            >
              <i class="cir-icon pi pi-check-circle"></i>
              <span class="detail-value">{{ feature }}</span>
            </div>
          </div>

          <!-- Right: Booking Details -->
          <div class="booking-details-card">
            <h2 class="card-title">Summary</h2>
            <hr class="my-3" />
            <div class="detail-row-price">
              <span class="detail-label">Package Price</span>
              <span class="detail-value">₹ {{ selectedPlan.price }}</span>
            </div>
            <hr class="my-3" />
            <div class="detail-row-price">
              <span class="detail-label">Payable Amount</span>
              <!-- <span v-if="selectedPlan.discount" class="detail-value">
                ₹
                {{ discountedPrice(selectedPlan.price, selectedPlan.discount) }}
              </span>
              <span v-else class="detail-value">
                ₹ {{ selectedPlan.price }}
              </span> -->
              <span class="detail-value">₹{{ selectedPlan.discount }}</span>
              
            </div>
            <hr class="my-3" />
            <!-- <button class="pay-button">Pay</button> -->
            <Button
              label="Pay now"
              icon="pi pi-check"
              class="pay-button"
              @click="paynow"
            />
          </div>
          <Dialog
            v-model:visible="loginDialog"
            modal
            header="Login Required"
            :style="{ width: '25rem' }"
          >
            <p>Please login to continue.</p>
            <template #footer>
              <Button
                label="Cancel"
                icon="pi pi-times"
                class="p-button-text"
                @click="loginDialog = false"
              />
              <Button
                label="Login"
                icon="pi pi-check"
                class="p-button-danger"
                @click="goToLogin"
              />
            </template>
          </Dialog>
          <Dialog
            v-model:visible="showQrDialog"
            modal
            header="Scan to Pay"
            :style="{ width: '30rem' }"
          >
            <div class="qr-dialog">
              <img
                src="@/assets/images/Barcode.jpg"
                alt="QR Code"
                class="qr-image"
              />
              <p class="qr-text">Scan this QR code to complete your payment.</p>
            </div>
          </Dialog>
        </div>
      </div>
    </div>

    <!-- Footer -->
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import axios from "axios";
export default {
  name: "GodGreekGamingWebsite",
  data() {
    return {
      isMobileMenuOpen: false,
      user: this.$store.state.userInfo.name,
      token: this.$store.state.userToken,
      phone: this.$store.state.userInfo.phone,
      showBookingDetails: false,
      plans: [],
      selectedPlan: null,
      loginDialog: false,
      showQrDialog: false,
    };
  },
  mounted() {
    const id = this.$route.params.id;
    if (id) {
      this.getMembershipDetailsById(id);
    }
  },
  methods: {
    toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
    },
    login() {
      this.$router.push("/login");
    },
    async getMembershipDetailsById(id) {
      try {
        const response = await APIService.get(`membership/get/${id}`);
        if (response.data.success) {
          const membership = response.data.data;

          // Map API response into selectedPlan
          this.selectedPlan = {
            _id: membership._id,
            title: membership.title,
            description: membership.features || [],
            price: parseFloat(membership.price),
            discount: membership.discount
              ? parseFloat(membership.discount)
              : null,
          };

          this.showBookingDetails = true;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail:
              response.data.message || "Failed to fetch membership details",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching membership details",
          life: 3000,
        });
        console.error("Error fetching membership details:", error);
      }
    },

    discountedPrice(price, discount) {
      return (price - (price * discount) / 100).toFixed(1);
    },
    async paynow() {
      const token = this.$store.state.userToken;
      const id = this.$route.params.id;

      if (!token) {
        this.loginDialog = true;
        return;
      }

      try {
        const response = await axios.post(
          `${process.env.VUE_APP_API_URL}purchaseplan/create`,
          { membership: id },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {
          const waLink = response.data.data.waLink;
          if (waLink) {
            window.open(waLink, "_blank");
            this.showQrDialog = false; // close QR dialog if open
          }
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message || "Failed to process payment",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while processing payment",
          life: 3000,
        });
        console.error("Payment error:", error);
      }
    },

    // async paynow() {
    //   const token = this.$store.state.userToken;
    //   const id = this.$route.params.id;

    //   if (!token) {
    //     this.loginDialog = true;
    //     return;
    //   }

    //   try {
    //     const uid = this.$store.state.userInfo.id;

    //     const paymentPayload = {
    //       membership: id,
    //       userid: uid,
    //       provider: "phonepe",
    //     };

    //     const paymentRes = await APIService.post(
    //       "membership/create-payment",
    //       paymentPayload
    //     );

    //     if (!paymentRes.data.success) {
    //       this.$toast.add({
    //         severity: "error",
    //         summary: "Payment Error",
    //         detail:
    //           paymentRes.data.message || "Failed to initiate PhonePe payment.",
    //       });
    //       return;
    //     }

    //     const orderId = paymentRes.data.orderId;
    //     const paymentUrl = paymentRes.data.url;

    //     window.open(paymentUrl, "_blank");

    //     const pollInterval = setInterval(async () => {
    //       try {
    //         const verifyRes = await APIService.post(
    //           "membership/verify-payment",
    //           {
    //             transactionId: orderId,
    //             provider: "phonepe",
    //           }
    //         );

    //         if (verifyRes.data.success) {
    //           clearInterval(pollInterval);

    //           try {
    //             const response = await axios.post(
    //               `${process.env.VUE_APP_API_URL}purchaseplan/create`,
    //               { membership: id },
    //               {
    //                 headers: {
    //                   Authorization: `Bearer ${token}`,
    //                 },
    //               }
    //             );

    //             if (response.data.success) {
    //               this.$toast.add({
    //                 severity: "success",
    //                 summary: "Membership Activated",
    //                 detail: "Your membership has been successfully activated.",
    //               });
    //               this.showQrDialog = false;
    //             } else {
    //               this.$toast.add({
    //                 severity: "error",
    //                 summary: "Activation Failed",
    //                 detail:
    //                   response.data.message ||
    //                   "Payment done but activation failed.",
    //               });
    //             }
    //           } catch (err) {
    //             console.error("Activation error:", err);
    //             this.$toast.add({
    //               severity: "error",
    //               summary: "Error",
    //               detail:
    //                 "Payment successful, but activation failed. Contact support.",
    //             });
    //           }
    //         } else if (verifyRes.data.phonepeCode !== "PAYMENT_PENDING") {
    //           clearInterval(pollInterval);
    //           this.$toast.add({
    //             severity: "error",
    //             summary: "Payment Failed",
    //             detail:
    //               verifyRes.data.message || "Payment could not be completed.",
    //           });
    //         }
    //       } catch (err) {
    //         clearInterval(pollInterval);
    //         console.error("Polling error:", err);
    //         this.$toast.add({
    //           severity: "error",
    //           summary: "Error",
    //           detail: "Error checking payment status",
    //         });
    //       }
    //     }, 20000);
    //   } catch (error) {
    //     console.error("PhonePe Payment Error:", error);
    //     this.$toast.add({
    //       severity: "error",
    //       summary: "Error",
    //       detail:
    //         error.response?.data?.message ||
    //         "Oops! Something went wrong during payment.",
    //     });
    //   }
    // },

    goToLogin() {
      this.loginDialog = false;
      this.$router.push({ name: "login" });
    },
    onClickPrivacy() {
      this.$router.push({ name: "PrivacyPolicy" });
    },
    onClickTerms() {
      this.$router.push({ name: "TermsCondition" });
    },
    onClickContactUs() {
      this.$router.push({ name: "ContactUs" });
    },
    onClickRulesndRegulations() {
      this.$router.push({ name: "RulesandRegulations" });
    },
    onClickMembership() {
      this.$router.push({ name: "MembershipUser" });
    },

    logout() {
      this.showProfileMenu = false;
      // Clear token / user data
      localStorage.removeItem("userToken");
      this.$store.commit("setUserToken", null);
      this.$router.push("/login");
    },

    scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
  },
};
</script>

<style scoped>
.membership-page {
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

.privacy-policy {
  /* min-height: 100vh; */
  display: flex-column;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
  background-color: black;
  margin-top: 90px;
}

.privacy-container {
  background-color: #14141c;
  color: #ffffff;
  padding: 35px;
  max-width: 1000px;
  margin: 0 auto;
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
  padding-left: 30px;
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
}

.game-categories::-webkit-scrollbar {
  display: none;
  /* Chrome/Safari */
}

.category-btn {
  flex: 0 0 auto;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 700;
  background: transparent;
  color: #fff !important;
  border: 2px solid #e50914 !important;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 30px;
}

.category-btn.active,
.category-btn:hover {
  background: #e50914 !important;
  color: #fff !important;
}

.category-btn.active,
.category-btn:hover {
  background: #e50914 !important;
  color: #fff;
}

.cir-icon {
  color: rgba(229, 9, 20, 0.9);
}

.booking-container {
  display: flex;
  flex-direction: row;
  background-color: #14141c;
  padding-left: 30px;
  padding-right: 30px;
  padding-bottom: 80px;
  justify-content: center;
  margin: 0 auto;
  max-width: 1000px;
  gap: 10px;
}

.game-details-card {
  flex: 0 0 70%;
  background: #1e1e26;
  padding: 20px;
  border-radius: 10px;
  color: #fff;
}

.booking-details-card {
  flex: 0 0 30%;
  background: #1e1e26;
  padding: 20px;
  border-radius: 10px;
  color: #fff;
}

.booking-title {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 15px;
  text-align: center;
}

.detail-row {
  display: flex;
  justify-content: start;
  margin-bottom: 10px;
  font-size: 14px;
  gap: 10px;
}

.detail-row-price {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 16px;
  gap: 10px;
}

.detail-label {
  color: #b4b4b4;
}

.detail-value {
  color: #fff;
}

.pay-button {
  width: 100%;
  padding: 10px;
  background: #e50914 !important;
  color: #fff !important;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.3s ease;
}

.qr-dialog {
  text-align: center;
}

.qr-image {
  max-width: 200px;
  margin: 20px auto;
  display: block;
}

.qr-text {
  font-size: 14px;
  margin-top: 10px;
  color: #b4b4b4;
}

@media (max-width: 991px) {
  .booking-container {
    flex-direction: column;
    align-items: stretch;
    padding: 20px;
  }

  .game-details-card,
  .booking-details-card {
    flex: 1 1 100%;
    width: 100%;
  }
}

/* Small Mobile adjustments */
@media (max-width: 480px) {
  .booking-container {
    padding: 15px;
    gap: 15px;
  }

  .game-details-card,
  .booking-details-card {
    padding: 15px;
  }
}

.nav-btn {
  padding: 10px 25px;
  font-size: 16px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 5px;
}

.login-btn {
  width: 150px;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 700;
  background: rgba(229, 9, 20, 0.9) !important;
  color: #fff;
  border: none !important;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: "Barlow", sans-serif;
}

/* Hide hamburger on desktop */
.hamburger {
  display: none;
  font-size: 24px;
  color: #fff;
  cursor: pointer;
}

/* Mobile Menu styles */
.mobile-menu {
  background: #303030;
  padding: 20px;
}

.mobile-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.mobile-menu li {
  margin: 15px 0;
}

.mobile-menu a {
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  text-decoration: none;
}

/* Desktop-only elements */
.desktop-menu {
  display: flex;
  align-items: center;
}

/* Responsive rules */
@media (max-width: 768px) {
  .desktop-menu {
    display: none !important;
  }

  .hamburger {
    display: block;
  }
}

/* Slide animation */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
