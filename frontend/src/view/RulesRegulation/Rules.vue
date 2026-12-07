<template>
  <div class="privacy-policy-page">
    <!-- Header -->

    <!-- Privacy policy content -->
    <div class="privacy-policy">
      <div class="privacy-container">
        <h1>Rules And Regulations</h1>
        <p>Usage & Equipment Rules</p>

        <ol class="privacy-list">
          <li>
            <h2>Handle with care</h2>
            <ul class="info-list">
              <li>
                PCs, PS5, VR Headsets, Racing Cockpit, Controllers, Headphones
                and all the other accessories must be used responsibly.
              </li>
            </ul>
          </li>
          <li>
            <h2>Rough Usage or Damage</h2>
            <ul class="info-list">
              <li>
                If any damage is done by your side, you will be held responsible
                and will have to pay the amount (repairing/replacement cost).
              </li>
              <li>⁠In case of serious damage, new item charges will apply.</li>
            </ul>
          </li>
          <li>
            <h2>Food & Drinks</h2>
            <ul class="info-list">
              <li>Only allowed in the designated food area.</li>
              <li>Strictly no food/drink near any system or setup.</li>
            </ul>
          </li>
          <li>
            <h2>Prohibited Items</h2>
            <ul class="info-list">
              <li>Weapons or Hazardous Items</li>
              <li>⁠Flammable or Explosive Materials</li>
              <li>Alcoholic Beverages</li>
              <li>⁠Tobacco Products (smoking allowed in smoking zone)</li>
              <li>Pets & Animals</li>
              <strong>Note:</strong>
              If found with any harmful/alcoholic/tobacco items; will cancel the
              current booking and will be blacklisted from future bookings. Also
              legal actions will be taken.
            </ul>
          </li>
          <li>
            <h2>Slot Booking & Timings</h2>
            <ul class="info-list">
              <li>Be on time for your slot.</li>
              <li>
                ⁠Late arrivals won’t get extra time or if someone doesn’t arrive
                after booking or is late, their slot will be passed to another
                customer.
              </li>
              <strong>Note:</strong>There is a 20 min deadline before passing the slot.
            </ul>
          </li>
          <li>
            <h2>Account & System Use</h2>
            <ul class="info-list">
              <li>
                Do not change or log into any PC/PS5 account without permission.
              </li>
              <li>⁠Inform management before using or switching accounts.</li>
            </ul>
          </li>
          <li>
            <h2>Cleanliness & Hygiene</h2>
            <ul class="info-list">
              <li>Keep the play area clean and use the dustbins provided.</li>
              <li>
                Anyone causing excessive mess will be charged a cleaning fee.
              </li>
            </ul>
          </li>
          <li>
            <h2>Behaviour & Conduct</h2>
            <ul class="info-list">
              <li>
                No abusive languages, harassment or offensive behaviour will be
                tolerated.
              </li>
              <li>⁠Respect staff, fellow gamers and property.</li>
              <li>
                ⁠Fighting or creating disturbance will lead to immediate removed
                & blacklist.
              </li>
            </ul>
          </li>
          <li>
            <h2>Noise & Disturbance</h2>
            <ul class="info-list">
              <li>
                Use given headphones for gaming; no external speakers allowed.
              </li>
              <li>
                ⁠Keep your volume low while speaking on calls or with teammates.
              </li>
            </ul>
          </li>
          <li>
            <h2>Age Restrictions & VR Rules</h2>
            <ul class="info-list">
              <li>
                Children below 12 must be accompanied by an adult/guardian.
              </li>
              <li>
                Age restricted games (18+) will only be allowed to eligible
                players.
              </li>
              <li>
                ⁠VR is proposed to be played by people over the age of 12, if
                any customer under 12 still urges to play, a consent will be
                required by a parent/guardian on paper; as it can damage the
                eyes.
              </li>
              <li>
                People will sensitive eyes should not play the VR, or play at
                their own risk.
              </li>
            </ul>
          </li>
          <li>
            <h2>Network & Fair Play</h2>
            <ul class="info-list">
              <li>
                No hacking, cheating or installing unauthorised software on any
                system.
              </li>
              <li>
                Using cheats, mods or tampering with systems will result in a
                permanent ban and a strict action.
              </li>
            </ul>
          </li>
          <li>
            <h2>Personal Belongings</h2>
            <ul class="info-list">
              <li>
                Management is not responsible for lost/stolen personal items.
              </li>
              <li>⁠Kindly keep your valuables with you at all times.</li>
            </ul>
          </li>
          <li>
            <h2>Emergency & Safety</h2>
            <ul class="info-list">
              <li>Follow staff instructions in case of fire or emergencies.</li>
              <li>
                ⁠⁠Do not block emergency exits or tamper with safety equipment
                (fire extinguishers, CCTV, etc.)
              </li>
            </ul>
          </li>
          <li>
            <h2>Recording/Streaming & Technical Failure</h2>
            <ul class="info-list">
              <li>
                Unauthorised recording/streaming inside the hub is not allowed.
              </li>
              <li>
                Only approved streamers/content creators may record gameplay
                (charges apply).
              </li>
              <li>
                In case of power cut or technical issues, extra time will be
                given only if possible. Refunds or adjustments are at
                management’s discretion.
              </li>
            </ul>
          </li>
          <li>
            <h2>Memberships & Offers</h2>
            <ul class="info-list">
              <li>
                Members will have to book slots in advance (6 hours before;
                depending on availability) to claim their included free hours.
              </li>
              <li>
                Membership discounts and offers are valid only for the member.
              </li>
              <li>
                Sharing memberships or free hours with others is strictly
                prohibited.
              </li>
            </ul>
          </li>
          <p>
            Management reserves the right to cancel bookings straight away or
            deny entry to anyone violating rules and legal action will be taken.
          </p>
        </ol>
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
  min-height: 100vh;
  display: flex;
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
}
</style>
