<template>
  <div class="privacy-policy-page">
    <!-- Header -->
     
    <!-- Privacy policy content -->
    <div class="privacy-policy">
      <div class="privacy-container">
        <h1>Contact Us</h1>
      </div>
      <div class="contact-section">
        <div class="contact-container">
          <!-- Left side text -->
          <div class="contact-info">
            <span class="join-text">JOIN US NOW!</span>
            <h2 class="main-heading">
              PLAY, COMPETE, AND WIN AT <br />
              GODGreek
            </h2>
            <p class="info-text">
              Don’t miss out on the ultimate gaming experience at GodGreek.
              Secure your slot today and enjoy Next level games
            </p>
          </div>

          <!-- Right side form -->
          <form class="contact-form">
            <div class="form-row">
              <input type="text" placeholder="First Name*" required />
              <input type="text" placeholder="Last Name" />
            </div>
            <div class="form-row">
              <input type="email" placeholder="Your Email *" required />
              <input type="tel" placeholder="Your Phone *" required />
            </div>
            <div class="form-row">
              <textarea placeholder="Message *" required></textarea>
            </div>
            <button type="submit" class="submit-btn">Submit</button>
          </form>
        </div>
      </div>
    </div>

    <!-- Footer -->
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import moment from "moment";
// import APIService from "@/services/api.service";
// import image1 from '../../assets/images/vibe1.svg'
import image2 from "../../assets/images/vibe2.svg";
import image3 from "../../assets/images/vibe3.svg";
import image4 from "../../assets/images/vibe4.svg";
// import image5 from '../../assets/images/vibe5.svg'
export default {
  name: "GodGreekGamingWebsite",
  data() {
    return {
      isMobileMenuOpen: false,
      user: this.$store.state.userInfo.name, // will be filled after login
      loginDialog: false,
      form: {
        name: "",
        email: "",
        message: "",
      },
      activeCategory: 0,
      phone: this.$store.state.userInfo.phone,
      sdate: null,
      stime: null,
      etime: null,
      slot: [],
      variants: [], // will hold variant array
      selectedVariant: null,
      selectedSlot: null,
      showPersonVisible: false,
      showCalTime: false,
      showSeat: false,
      showBookingDetails: false,
      games: [],
      photos: [
        { url: image3, alt: "Vibe photo 1" },
        { url: image2, alt: "Vibe photo 2" },
        { url: image3, alt: "Vibe photo 3" },
        { url: image4, alt: "Vibe photo 4" },
        { url: image3, alt: "Vibe photo 5" },
        { url: image2, alt: "Vibe photo 6" },
      ],
      categories: [],
      showDialog: false,
      selectedGame: null,
      selectedPerson: 1,
      PersonNo: 1,
      selectedSeats: [],
    };
  },
  computed: {
    loopedPhotos() {
      return [...this.photos, ...this.photos];
    },
    loopedCategories() {
      return [...this.categories, ...this.categories];
    },
    minStartTime() {
      if (!this.sdate) return null;

      const selectedDate = new Date(this.sdate);
      const now = new Date();

      // If the selected date is today → block past times
      if (
        selectedDate.getDate() === now.getDate() &&
        selectedDate.getMonth() === now.getMonth() &&
        selectedDate.getFullYear() === now.getFullYear()
      ) {
        return now; // restrict before current time
      }

      return null; // no restriction for future dates
    },
  },
  mounted() {
    this.getCategory();
  },
  methods: {
    toggleMobileMenu() {
      this.isMobileMenuOpen = !this.isMobileMenuOpen;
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
    goBackDateTime() {
      this.showCalTime = false;
    },
    onPrecess() {
      this.showBookingDetails = true;
      this.showSeat = false;
    },
    goBackTimeSlot() {
      this.showCalTime = false;
      this.showPersonVisible = true;
      this.slot = [];
    },
    DateTimeNext() {
      if (this.slot.length === 0) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please select a time slot.",
          life: 3000,
        });
        return;
      }
      this.showCalTime = false;
      this.showDialog = false;
      this.showSeat = true;
    },
    toggleSlot(startTime, endTime) {
      const slotIndex = this.slot.findIndex(
        (s) => s.starttime === startTime && s.endtime === endTime
      );

      if (slotIndex > -1) {
        this.slot.splice(slotIndex, 1);
      } else {
        // If slot doesn't exist, add it (toggle on)
        this.slot.push({ starttime: startTime, endtime: endTime });
      }

      // Update starttime and endtime with the last selected slot (if any)
      if (this.slot.length > 0) {
        this.starttime = this.slot[this.slot.length - 1].starttime;
        this.endtime = this.slot[this.slot.length - 1].endtime;
      } else {
        this.starttime = null;
        this.endtime = null;
      }
    },
    isSlotSelected(startTime, endTime) {
      return this.slot.some(
        (s) => s.starttime === startTime && s.endtime === endTime
      );
    },
    selectGame(game) {
      this.selectedGame = game;
      this.variants = game.variant;
    },
    resetForm() {
      this.sdate = null;
      this.stime = null;
      this.etime = null;
      this.selectedVariant = null;
      this.selectedSlot = null;
    },
    onVariantChange() {
      const variant = this.variants.find((v) => v._id === this.selectedVariant);
      if (variant) {
        this.selectedSlot = variant.slot;
      }
      this.stime = null;
      this.etime = null;
    },

    onStartTimeChange() {
      if (!this.stime || !this.selectedVariant) return;

      const variant = this.variants.find((v) => v._id === this.selectedVariant);
      if (!variant) return;

      // parse slot duration (e.g., "30 min")
      const slotMinutes = parseInt(variant.slot);
      if (!isNaN(slotMinutes)) {
        const start = moment(this.stime);
        this.etime = start.add(slotMinutes, "minutes").toDate();
      }
    },
    async submitBooking() {
      try {
        const uid = this.$store.state.userInfo.id;

        const paymentPayload = {
          gameid: "68ad55dd1cd039af4a7bb5ac",
          variantid: "68aed6bc4e0199ec0d0f6013",
          userid: uid, // your logged-in userId
        };

        const paymentRes = await APIService.post(
          "game/create-payment",
          paymentPayload
        );

        // Step 2: Open Razorpay Checkout
        this.openRazorpay(paymentRes.data.order);

        this.showDialog = false;
        this.showBookingDetails = false;
      } catch (error) {
        console.error("Payment Init Error:", error);
        // alert("Oops! Something went wrong while initializing payment.");
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Oops! Something went wrong while initializing payment.",
          life: 3000,
        });
      }
    },

    async openRazorpay(order) {
      if (!window.Razorpay) {
        // alert("Razorpay SDK failed to load. Please check your internet connection.");

        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "Razorpay SDK failed to load. Please check your internet connection.",
          life: 3000,
        });
        return;
      }

      const options = {
        key: "rzp_test_R9S9MW1Uweiphq", // from Razorpay Dashboard
        amount: order.amount,
        currency: order.currency,
        name: "Game Booking",
        description: "Payment for game booking",
        order_id: order.id,
        handler: async (response) => {

          try {
            // Step 3: Verify payment with backend
            const verifyRes = await APIService.post("game/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });


            if (verifyRes.data.success) {
              // Step 4: Only if verification success → create booking
              const bookingPayload = {
                phone: this.$store.state.userInfo.phone,
                startdate: moment(this.sdate).format("YYYY-MM-DD"),
                person: this.PersonNo,
                selected_seat: this.selectedSeats.map((seat) => ({
                  seat_no: seat.toString(),
                })),
                slot: this.slot,
                game: this.selectedGame?._id,
                variantid: this.selectedVariant,
              };

              const bookingRes = await APIService.post(
                "booking/create",
                bookingPayload
              );

              this.$toast.add({
                severity: "success",
                summary: "Booking Successful",
                detail: "Your booking is confirmed",
                life: 3000,
              });
              return bookingRes;
            } else {
              alert("Payment verification failed! Booking not created.");
            }
          } catch (err) {
            console.error("Verification/Booking Error:", err);
            alert("Oops! Something went wrong. Please try again.");
          }
        },
        prefill: {
          name: this.userName || "Guest",
          email: this.userEmail || "test@example.com",
          contact: this.phone,
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new window.Razorpay(options);

      // Handle payment failure
      rzp.on("payment.failed", function (response) {
        console.error("Payment Failed:", response.error);
        // alert("");
        this.$toast.add({
          severity: "error",
          summary: "Payment failed",
          detail: "Oops! Payment failed 😞. Booking not created.",
          life: 3000,
        });
      });

      rzp.open();
    },

    logout() {
      this.showProfileMenu = false;
      // Clear token / user data
      localStorage.removeItem("userToken");
      this.$store.commit("setUserToken", null);
      this.$router.push("/login");
    },
    openDialog(game) {
      const token = this.$store.state.userToken;

      if (!token || token === null || token === "") {
        this.loginDialog = true;
        return;
      } else {
        this.selectedGame = game;
        this.showDialog = false;
        this.showPersonVisible = true;
      }
    },
    goToLogin() {
      this.loginDialog = false;
      this.$router.push({ name: "login" });
    },

    async getCategory() {
      try {
        const response = await APIService.get("category/dropdown/active");
        if (Array.isArray(response.data.data)) {
          this.categories = response.data.data.map((category) => ({
            id: category._id || category.id,
            name: category.name,
          }));
          if (this.categories.length > 0) {
            this.setActiveCategory(0, this.categories[0].id);
          }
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
      }
    },
    async setActiveCategory(index, categoryId) {
      this.activeCategory = index;
      try {
        const response = await APIService.get(
          `game/get?category=${categoryId}`
        );

        if (response.data.success) {
          this.games = response.data.data;

          if (this.games.length > 0) {
            this.selectedGame = this.games[0];
            this.variants = this.games[0].variant;
          } else {
            this.selectedGame = null;
            this.variants = [];
          }
        }
      } catch (error) {
        console.error(error);
      }
    },
    onNextPerson() {
      this.PersonNo = this.selectedPerson;
      this.showPersonVisible = false;
      this.showCalTime = true;
    },

    toggleSeat(seatNumber) {
      const index = this.selectedSeats.indexOf(seatNumber);
      if (index === -1) {
        // Check if adding a new seat would exceed PersonNo
        if (this.selectedSeats.length >= this.PersonNo) {
          this.$toast.add({
            severity: "error",
            summary: "Selection Error",
            detail: "You can select only one system per person.",
            life: 3000,
          });
          return;
        }
        this.selectedSeats.push(seatNumber);
      } else {
        this.selectedSeats.splice(index, 1);
      }
    },
    resetSeats() {
      this.selectedSeats = [];
    },
    scrollLeft() {
      this.$refs.categoriesContainer.scrollBy({
        left: -200,
        behavior: "smooth",
      });
    },
    scrollRight() {
      this.$refs.categoriesContainer.scrollBy({
        left: 200,
        behavior: "smooth",
      });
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
.privacy-policy-page {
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

.scroll-to-top {
  background: none;
  border: none;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.scroll-to-top:hover {
  transform: translateY(-2px);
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
  background-color: #14141c;
  padding-left: 30px;
  padding-right: 30px;
  padding-bottom: 80px;
  display: flex;
  justify-content: center;
  margin: 0 auto;
  max-width: 1000px;
}

.contact-container {
  display: flex;
  max-width: 1200px;
  width: 100%;
  gap: 60px;
  align-items: flex-start;
  justify-content: space-between;
}

.contact-info {
  flex: 1;
  color: #fff;
}

.join-text {
  font-size: 12px;
  color: #e50914 !important;
  font-weight: bold;
  letter-spacing: 1px;
}

.contact-info h2 {
  font-size: 32px;
  font-weight: 900;
  margin: 20px 0 10px;
  text-transform: uppercase;
}

.contact-info p {
  font-size: 16px;
  color: #d4d5d9;
  max-width: 400px;
}

.contact-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-row input,
.form-row textarea {
  flex: 1;
  background: #450a0e;
  border: none;
  outline: none;
  padding: 14px 16px;
  color: #fff;
  font-size: 14px;
  border-radius: 4px;
}

.form-row textarea {
  min-height: 120px;
  resize: none;
}

.submit-btn {
  align-self: flex-start;
  background: #e50914 !important;
  border: none;
  padding: 12px 32px;
  border-radius: 6px;
  color: #fff;
  font-weight: bold;
  cursor: pointer;
  transition: opacity 0.3s ease;
}

.submit-btn:hover {
  opacity: 0.9;
}

@media (max-width: 768px) {
  .contact-container {
    flex-direction: column;
    gap: 40px;
  }

  .form-row {
    flex-direction: column;
  }
}
.main-heading {
  font-family: "Barlow", sans-serif;
}
.info-text {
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
