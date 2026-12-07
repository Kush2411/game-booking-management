<template>
  <div class="membership-page">
    <!-- Header -->
    <!-- Privacy policy content -->
    <div
      class="privacy-policy"
      :class="{ 'home-route': $route.path === '/Home' }"
    >
      <div
        v-if="$route.path !== '/Home'"
        class="privacy-container animate-hidden"
      >
        <h1>OUR PLANS</h1>
      </div>
      <div
        class="contact-section category-slider-wrapper"
        :class="{ 'home-route': $route.path === '/Home' }"
      >
        <div class="plans-section" v-if="plans.length > 0">
          <div class="plans-grid animate-hidden-left">
            <div v-for="(plan, index) in plans" :key="index" class="plan-card">
              <h2 class="mt-4 heading-title">{{ plan.title.toUpperCase() }}</h2>
              <ul class="desc mt-3 pr-3 animate-hidden">
                <li
                  class="my-3 mx-3 flex justify-content-start gap-2"
                  v-for="(feature, i) in plan.description"
                  :key="i"
                >
                  <i class="cir-icon pi pi-check-circle"></i
                  ><span>{{ feature }}</span>
                </li>
              </ul>
              <hr class="my-4" />
              <div class="price-section my-3 animate-hidden-right">
                <span v-if="plan.discount">
                  <span class="price">₹ {{ plan.discount }}</span>
                  <span class="old-price">₹{{ plan.price }}</span>
                </span>
                <span v-else class="price">₹ {{ plan.price }}</span>
              </div>
              <Button
                v-if="isPlanActive(plan._id)"
                label="Active"
                class="buy-btn animate-hidden-right"
              />
              <Button
                v-else
                @click="BuyNow(plan)"
                label="Buy Now"
                style="cursor: pointer"
                class="buy-btn animate-hidden-right"
              />
            </div>
          </div>
        </div>
        <div v-else class="plans-section text-center py-6 animate-hidden">
          <p class="text-lg font-semibold">No plans available</p>
        </div>
      </div>
    </div>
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
      activeCategory: 0,
      phone: this.$store.state.userInfo.phone,
      categories: [],
      plans: [],
      activePlanIds: [],
    };
  },
  mounted() {
    this.getMembership();
    this.getUserConfirmedPlans();
  },
  methods: {
    setupIntersectionObserver() {
      const observerOptions = {
        root: null,
        threshold: 0,
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-visible");
            observer.unobserve(entry.target);
          }
        });
      }, observerOptions);

      const animatedElements = document.querySelectorAll(
        ".animate-hidden, .animate-hidden-left, .animate-hidden-right"
      );
      animatedElements.forEach((element) => observer.observe(element));
    },
    toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
    },
    login() {
      this.$router.push("/login");
    },
    isPlanActive(planId) {
      return this.activePlanIds.includes(planId);
    },
    async BuyNow(plan) {
      try {
        const payload = {
          membershipid: plan._id,
          userid: this.$store.state.userInfo.id,
          amount: plan.discount * 100,
        };

        const response = await APIService.post(
          "membership/create-payment",
          payload
        );

        if (response.data.success) {
          const { merchantOrderId, checkoutUrl } = response.data;
          localStorage.setItem("membershipOrderId", merchantOrderId);
          localStorage.setItem("membershipPlan", JSON.stringify(plan));
          window.location.href = checkoutUrl;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to initiate payment",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error creating payment:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: error.response?.data?.message || "Something went wrong",
          life: 3000,
        });
      }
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
    async getMembership() {
      try {
        const response = await APIService.get("membership/get");

        if (response.data.success) {
          this.plans = response.data.data.map((plan) => ({
            _id: plan._id,
            title: plan.title,
            description: plan.features,
            price: parseFloat(plan.price),
            discount: parseFloat(plan.discount),
          }));
          this.$nextTick(() => {
            this.setupIntersectionObserver();
          });
        } else {
          this.plans = [];
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail:
              response.data?.Message || "Failed to fetch membership plans",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error fetching membership plans:", error);
        this.plans = [];
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.Message ||
            "An error occurred while fetching membership plans",
          life: 3000,
        });
      }
    },
    async getUserConfirmedPlans() {
      try {
        const response = await axios.get(
          `${process.env.VUE_APP_API_URL}purchaseplan/get/user?status=confirmed`,
          {
            headers: {
              Authorization: `Bearer ${this.$store.state.userToken}`,
            },
          }
        );

        if (response.data.success) {
          this.activePlanIds = response.data.data
            .filter((plan) => plan.status === "confirmed")
            .map((plan) => plan.membership._id);
        } else {
          this.activePlanIds = [];
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail:
              response.data?.Message || "Failed to fetch user confirmed plans",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error fetching user confirmed plans:", error);
        this.activePlanIds = [];
      }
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

.privacy-policy.home-route {
  background-color: transparent; /* or whatever default */
  margin-top: 0;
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

.privacy-container.home-route {
  background-color: transparent;
  color: inherit; /* or your default */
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

.contact-section {
  display: flex;
  flex-direction: column;
  background-color: #14141c;
  padding-left: 30px;
  padding-right: 30px;
  padding-bottom: 80px;
  display: flex;
  justify-content: center;
  margin: 0 auto;
  max-width: 1000px;
}

.contact-section.home-route {
  background-color: transparent; /* remove background on Home */
  padding-left: 0;
  padding-right: 0;
  padding-bottom: 0;
}

.category-slider-wrapper {
  display: flex;
  align-items: center; /* vertically center arrows */
  justify-content: center;
  gap: 20px; /* space between arrows and plans */
  flex-direction: row;
}

.category-btn {
  padding: 15px 40px;
}
.game-categories {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE/Edge */
  flex: 1;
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

.arrow {
  background: #e50914 !important;
  border: #e50914 !important;
  border: none;
  color: #fff !important;
  font-size: 24px;
  padding: 10px 15px;
  cursor: pointer;
  transition: 0.3s;
  flex-shrink: 0;
}

.arrow:hover {
  background: #b0070f !important;
}

.arrow.left {
  margin-right: 10px;
}

.arrow.right {
  margin-left: 10px;
}

.category-btn.active,
.category-btn:hover {
  background: #e50914 !important;
  color: #fff;
}

/* .plans-section {
  display: flex;
  flex-direction: column;
  margin-top: 20px;
  width: 100%;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
  background-color: #14141c;
  padding: 20px;
  border-radius: 12px;
  max-height: 600px;
} */
.plans-section {
  flex: 1;
  max-width: 1000px;
  overflow-x: auto; /* ✅ horizontal scroll */
  overflow-y: hidden; /* hide vertical */
  padding: 20px;
  border-radius: 12px;
}

.plans-grid {
  display: flex;
  flex-wrap: nowrap; /* ✅ no wrapping, force horizontal row */
  gap: 20px;
  scroll-behavior: smooth;
}

.plan-card {
  flex: 0 0 calc(33.33% - 20px); /* ✅ 3 per row on desktop */
  max-width: calc(33.33% - 20px);
  background: #1e1e26;
  padding: 25px;
  border-radius: 12px;
  text-align: center;
  color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s ease-in-out;
  height: auto;
}

.plan-card:hover {
  transform: translateY(-5px);
}

/* Tablet (2 per row visible) */
@media (max-width: 991px) {
  .plan-card {
    flex: 0 0 calc(50% - 20px);
    max-width: calc(50% - 20px);
  }
}

/* Mobile (1 per row visible) */
@media (max-width: 640px) {
  .plan-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .plan-card .bottom-section {
    margin-top: auto; /* push price + button to bottom */
  }
}

/* .desc {
  list-style-type: none;
  text-align: left;
  max-height: 250px;
  overflow-y: auto;
  padding-right: 8px;
} */
.desc {
  list-style-type: none;
  text-align: left;
  height: 358px; /* ✅ fits ~6 items */
  overflow-y: auto; /* ✅ scroll after 6 items */
  padding-right: 8px;
}
.buy-btn {
  width: 230px;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 700;
  background: rgba(229, 9, 20, 0.9) !important;
  color: #fff;
  border: none !important;
  /* cursor: pointer; */
  transition: all 0.3s ease;
}
.price-section {
  display: flex;
  justify-content: center;
  height: 100px;
  align-items: center;
}
.price {
  font-size: 32px;
  font-weight: 700;
  color: #fff;
  margin-right: 15px;
}
.old-price {
  font-size: 20px;
  font-weight: 500;
  color: #fff;
  text-decoration: line-through;
  text-decoration-color: rgba(229, 9, 20, 0.9);
}
.cir-icon {
  color: rgba(229, 9, 20, 0.9);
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
@media (max-width: 991px) {
  .plan-card {
    min-height: 670px;
  }
  .buy-btn {
    width: 220px;
    font-size: 15px;
  }
}

@media (max-width: 640px) {
  .plan-card {
    min-height: 670px;
  }
  .buy-btn {
    width: 100%;
    padding: 12px 0;
    font-size: 14px;
  }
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
.nav-btn {
  padding: 10px 25px;
  font-size: 16px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 5px;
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
.heading-title {
  min-height: 120px;
  line-height: 1.2em;
  margin-bottom: 1rem;
  word-break: break-word;
}

@media (max-width: 640px) {
  .arrow {
    display: none;
  }
  .heading-title {
    min-height: auto;
    font-size: 1.2rem;
  }
  .buy-btn {
    width: 100%; /* full width of card */
    padding: 12px 0;
  }
  .category-slider-wrapper {
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  .plans-section {
    max-width: 300px; /* viewport for 1 card */
    /* overflow: hidden; */
    padding: 0;
  }

  .plan-card {
    flex: 0 0 100%; /* only 1 card width */
    max-width: 100%;
    height: auto; /* auto height for mobile */
  }

  .arrow {
    padding: 10px;
    font-size: 20px;
  }
}
@media (max-width: 991px) {
  .plans-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Responsive: 1 per row on mobile */
@media (max-width: 640px) {
  .plans-grid {
    grid-template-columns: repeat(1, 1fr);
  }
}

.animate-hidden {
  opacity: 0;
  transform: translateY(100px);
  transition: all 1.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.animate-hidden-left {
  opacity: 0;
  transform: translateX(-100px);
  transition: all 1.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.animate-hidden-right {
  opacity: 0;
  transform: translateX(100px);
  transition: all 1.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.animate-visible {
  opacity: 1;
  transform: translateY(0) translateX(0);
}

.plans-grid.animate-hidden > .plan-card {
  transition-delay: 0s;
}

.plans-grid.animate-hidden > .plan-card:nth-child(1) {
  transition-delay: 0.1s;
}

.plans-grid.animate-hidden > .plan-card:nth-child(2) {
  transition-delay: 0.2s;
}

.plans-grid.animate-hidden > .plan-card:nth-child(3) {
  transition-delay: 0.3s;
}

.plans-grid.animate-hidden > .plan-card:nth-child(4) {
  transition-delay: 0.4s;
}
.desc.animate-hidden > li {
  opacity: 0;
  transform: translateX(-50px);
  transition: all 1.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.desc.animate-hidden > li:nth-child(1) {
  transition-delay: 0.1s;
}
.desc.animate-hidden > li:nth-child(2) {
  transition-delay: 0.2s;
}
.desc.animate-hidden > li:nth-child(3) {
  transition-delay: 0.3s;
}
.desc.animate-hidden > li:nth-child(4) {
  transition-delay: 0.4s;
}
.desc.animate-visible > li {
  opacity: 1;
  transform: translateX(0);
}
</style>
