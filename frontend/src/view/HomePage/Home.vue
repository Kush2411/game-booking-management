<template>
  <div class="gaming-website">
    <!-- Header -->

    <!-- Hero Section -->
    <section class="hero animate-hidden" id="home">
      <div class="hero-background">
        <img
          src="@/assets/images/img1.svg"
          alt="Gaming Setup"
          class="hero-bg-img"
        />
        <div class="hero-overlay"></div>
      </div>
      <!-- <div class="hero-content">
        <h1 class="hero-title">Level Up Your Fun at GodGreek</h1>
        <p class="hero-subtitle">
          Experience the ultimate gaming zone with VR, Arcade, PS5, and PC
          setups. Play solo or bring your squad—fun is guaranteed
        </p>
        <div class="hero-buttons">
          <Button class="btn btn-primary"
            ><a href="#games" class="book-btn">Book Your Game Now</a></Button
          >
        </div>
      </div> -->
      <div class="hero-content">
        <transition name="fade-slide" appear>
          <h1 class="hero-title">Level Up Your Fun at GodGreek</h1>
        </transition>
        <!-- Animate subtitle -->
        <transition name="fade-slide" appear>
          <p class="hero-subtitle">
            Experience the ultimate gaming zone with VR, Arcade, PS5, and PC
            setups. Play solo or bring your squad—fun is guaranteed
          </p>
        </transition>

        <!-- Animate buttons -->
        <transition name="fade-slide" appear>
          <div class="hero-buttons">
            <Button class="btn btn-primary">
              <a href="#games" class="book-btn">Book Your Game Now</a>
            </Button>
            <!-- <Button class="btn btn-secondary">Explore Games</Button> -->
          </div>
        </transition>
      </div>
    </section>

    <!-- Why Choose Section -->
    <section class="why-choose animate-hidden" id="about">
      <div class="container">
        <div class="why-choose-content">
          <div class="text-content animate-hidden-left">
            <h2 class="section-title">Why Choose GodGreek?</h2>
            <p class="section-subtitle">
              More than a gaming zone—we're an experience built for every gamer.
            </p>

            <div class="features-grid">
              <div class="feature-row">
                <div class="feature-item">
                  <img
                    src="@/assets/images/1.svg"
                    alt="Pro Gaming PCs"
                    class="feature-icon"
                  />
                  <div class="feature-text">
                    <h3 class="feature-title">Pro Gaming PCs</h3>
                    <p class="feature-desc">
                      Top-tier rigs with RTX graphics & high-refresh monitors.
                    </p>
                  </div>
                </div>
                <div class="feature-item">
                  <img
                    src="@/assets/images/2.svg"
                    alt="Esports Ready"
                    class="feature-icon"
                  />
                  <div class="feature-text">
                    <h3 class="feature-title">Esports Ready</h3>
                    <p class="feature-desc">
                      Play like the pros with low-latency gear & chairs built
                      for long hours.
                    </p>
                  </div>
                </div>
              </div>
              <div class="feature-row">
                <div class="feature-item">
                  <img
                    src="@/assets/images/3.svg"
                    alt="Fast Internet"
                    class="feature-icon"
                  />
                  <div class="feature-text">
                    <h3 class="feature-title">Fast Internet</h3>
                    <p class="feature-desc">
                      Uninterrupted gameplay with high-speed fiber connection.
                    </p>
                  </div>
                </div>
                <!-- <div class="feature-item">
                  <img
                    src="@/assets/images/4.svg"
                    alt="Snacks & Vibes"
                    class="feature-icon"
                  />
                  <div class="feature-text">
                    <h3 class="feature-title">Snacks & Vibes</h3>
                    <p class="feature-desc">
                      Fuel your session with café bites & a chill atmosphere.
                    </p>
                  </div>
                </div> -->
              </div>
            </div>
          </div>
          <div class="image-content">
            <img
              src="@/assets/images/5.svg"
              alt="Gaming Zone"
              class="why-choose-img"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Latest Titles Section -->
    <section class="latest-titles animate-hidden" id="games">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Play the Latest Titles</h2>
          <p class="section-subtitle">
            Stay ahead of the curve—play what's hot, the moment it drops.
          </p>
        </div>
        <!-- <div class="game-categories">
        <Button class="category-btn active">PC Esports</Button>
        <Button class="category-btn">Casual Fun</Button>
        <Button class="category-btn">Console Hits</Button>
      </div> -->
        <div class="category-slider-wrapper">
          <!-- Left Arrow -->
          <Button class="arrow left" @click="scrollLeft"> ‹ </Button>

          <!-- Categories -->
          <div class="game-categories" ref="categoriesContainer">
            <Button
              v-for="(category, index) in categories"
              :key="category.id"
              class="category-btn"
              :class="{ active: index === activeCategory }"
              @click="setActiveCategory(index, category.id)"
            >
              {{ category.name }}
            </Button>
          </div>

          <!-- Right Arrow -->
          <Button class="arrow right" @click="scrollRight"> › </Button>
        </div>
        <Dialog
          v-model:visible="showDialog"
          modal
          header="Game Details"
          :style="{ width: '600px' }"
          @hide="resetForm"
        >
          <!-- Form -->
          <div class="form-container">
            <!-- Row 1: Phone and Start Date -->
            <div class="form-row">
              <div class="form-field">
                <label for="phone" class="block font-medium mb-2">Phone</label>
                <InputRequiredText
                  v-model="phone"
                  id="phone"
                  PropName="Phone"
                  placeholder="Enter Phone number"
                  class="w-full p-inputtext-sm p-0"
                  :disabled="true"
                />
              </div>
              <div class="form-field">
                <label for="sdate" class="block font-medium mb-2"
                  >Start Date</label
                >
                <DatePicker
                  v-model="sdate"
                  id="sdate"
                  PropName="Date"
                  placeholder="Select Start Date"
                  class="w-full"
                  :minDate="new Date()"
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-field">
                <label>Slot</label>
                <p>{{ selectedSlot }}</p>
              </div>
            </div>
          </div>
          <!-- Footer Buttons -->
          <template #footer>
            <Button
              label="Cancel"
              icon="pi pi-times"
              class="p-button-text"
              @click="showDialog = false"
            />
            <Button
              label="Pay now"
              icon="pi pi-check"
              class="p-button-danger"
              @click="submitBooking"
            />
          </template>
        </Dialog>

        <Dialog
          v-model:visible="loginDialog"
          modal
          header="Login Required"
          :style="{
            width: '25rem',
            color: '#fff',
            background: '#1a1a1a',
            border: '2px solid #1a1a1a',
          }"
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

        <div
          v-if="games && !showCalTime && !showBookingDetails"
          class="games-showcase mt-2"
        >
          <div class="variant-grid">
            <div v-for="game in games" :key="game._id" class="variant-card">
              <img
                :src="
                  (game.images &&
                    game.images.length > 0 &&
                    game.images[0].path) ||
                  require('@/assets/images/Godgreek-Logo.png')
                "
                :alt="game.name || 'Game Image'"
                class="variant-card-img"
              />
              <h3 class="variant-card-title" @click="toggleFullTitle(game._id)">
                <span
                  v-if="!expandedTitles[game._id]"
                  class="truncated-title"
                  >{{ game.name }}</span
                >
                <span v-else class="full-title">{{ game.name }}</span>
              </h3>
              <span> ₹ {{ isWeekend ? game.weekend_price : game.price }}</span>
              <Button
                class="btn btn-primary select-btn mt-2"
                @click="openDialog(game)"
              >
                Select
              </Button>
            </div>
          </div>
          <Dialog
            v-model:visible="showPersonVisible"
            modal
            header="How Many Person?"
            :style="{
              width: '900px',
              background: '#1a1a1a',
              border: '2px solid #1a1a1a',
              color: '#fff',
            }"
          >
            <div class="person-selection-container">
              <div class="person-grid">
                <Button
                  v-for="n in buttonCount"
                  :key="n"
                  :label="n.toString()"
                  :class="[
                    'person-button',
                    selectedPerson === n ? 'selected' : '',
                  ]"
                  @click="onSelectPersonForGame(n)"
                />
              </div>
            </div>
            <div class="next-button-container mt-3">
              <Button label="Next" class="next-btn" @click="onNextPerson" />
            </div>
          </Dialog>
        </div>

        <Dialog
          v-model:visible="showTvScreen"
          modal
          header="On which TV system to play?"
          :style="{
            width: '900px',
            background: '#1a1a1a',
            border: '2px solid #1a1a1a',
            color: '#fff',
          }"
          @hide="resetSeats"
        >
          <div class="person-selection-container">
            <div class="tv-grid">
              <Button
                v-for="size in tvScreenOptions"
                :key="size"
                :label="size.toString()"
                :class="['person-button', { selected: tvScreenSize === size }]"
                @click="tvScreenSize = size"
              />
            </div>
          </div>
          <div class="next-button-container mt-3">
            <Button
              label="Process"
              class="next-btn"
              @click="onPrecessTvScreen"
              :disabled="!tvScreenSize"
            />
          </div>
        </Dialog>

        <div v-if="showCalTime" class="mt-4">
          <div class="calendar-upload-container">
            <div class="calendar-section">
              <DatePicker
                v-model="sdate"
                inline
                showWeek
                class="w-full sm:w-[30rem]"
                :minDate="new Date()"
                @update:modelValue="slotWiseDateSelection"
              />
            </div>
            <div class="upload-section">
              <div class="flex flex-column mb-3">
                <h3 class="slot-title">Select Slot</h3>
                <span class="time-title">10:00 to 24:00</span>
              </div>
              <div class="slot-options">
                <Button
                  v-for="slot in filteredSlots"
                  :key="slot.start"
                  class="slot-btn"
                  :class="{
                    selected: isSlotSelected(slot.start, slot.end),
                    disabled: slot.disabled,
                  }"
                  :disabled="slot.disabled"
                  @click="!slot.disabled && toggleSlot(slot.start, slot.end)"
                >
                  {{ slot.start }} - {{ slot.end }}
                </Button>
              </div>
              <div class="button-group">
                <button @click="goBackDateTime" class="nav-btn back-btn">
                  Back
                </button>
                <button
                  @click="DateTimeNext"
                  :disabled="disableNextBtn"
                  class="nav-btn next-btn"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        <Dialog
          v-model:visible="showPcScreen"
          modal
          header="How many system you want to play?"
          :style="{
            width: '900px',
            background: '#1a1a1a',
            border: '2px solid #1a1a1a',
            color: '#fff',
          }"
          @hide="resetSeats"
        >
          <div class="pc-selection-container">
            <div class="pc-grid">
              <Button
                v-for="pc in pcButtons"
                :key="pc.id"
                :label="pc.id.toString()"
                :class="['person-button', { selected: selectedPc === pc.id }]"
                :disabled="pc.disabled"
                @click="!pc.disabled && (selectedPc = pc.id)"
              />
            </div>
          </div>
          <div class="next-button-container mt-3">
            <Button
              label="Process"
              class="next-btn"
              @click="onPrecessPc"
              :disabled="!selectedPc"
            />
          </div>
        </Dialog>

        <div v-if="showBookingDetails">
          <div class="my-2 flex justify-content-end align-items-center">
            <Button class="nav-btn back-btn" @click="goBackPayment">
              Back
            </Button>
          </div>
          <div class="booking-container">
            <!-- Left: Game Details -->
            <div class="game-details-card">
              <h2 class="card-title">Game Details</h2>
              <div class="detail-row">
                <span class="detail-label">Game Name</span>
                <span class="detail-value">{{ selecetdGameName }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date</span>
                <span class="detail-value">{{ sdate }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Time</span>
                <span class="detail-value">{{ displayTime }}</span>
              </div>
              <!-- <div class="detail-row">
                <span class="detail-label">Description</span>
                <span class="detail-value">{{ disc }}</span>
              </div> -->
              <div class="detail-row-address">
                <span class="detail-label-address">Location</span>
                <span class="detail-value-address">
                  1st floor, SK house, opposite Drive In Cinema, Drive In Road,
                  Ahmedabad, Gujarat, India
                </span>
              </div>
            </div>

            <!-- Right: Booking Details -->
            <div class="booking-details-card">
              <h2 class="card-title">Booking Details</h2>
              <div class="detail-row">
                <span class="detail-label">Price</span>
                <!-- <span
                  class="detail-value"
                  v-show="this.categories[this.activeCategory].name == 'PS5'"
                  >₹ {{ mainPersonPrice }} (Main) + ₹ {{ extraPersonPrice }} ({{
                    PersonNo - 1
                  }}
                  others)</span
                >
                <span
                  v-show="this.categories[this.activeCategory].name == 'PC'"
                  class="detail-value"
                  >₹ {{ computedPricePc }} * {{ PersonNo }} person</span
                >
                <span
                  v-show="
                    this.categories[this.activeCategory].name == 'VR Racing'
                  "
                  class="detail-value"
                  >₹ {{ computedPricePc }} * {{ PersonNo }} person</span
                >
                <span
                  v-show="
                    this.categories[this.activeCategory].name == '⁠Cricket VR'
                  "
                  class="detail-value"
                  >₹ {{ computedPricePc }} * {{ PersonNo }} person</span
                > -->
                <span class="detail-value">{{ priceDetailText }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">You selected</span>
                <span class="detail-value"
                  >{{ slot.length }} slots for {{ PersonNo }} person
                </span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Payable Amount</span>
                <!-- <span
                  class="detail-value"
                  v-show="this.categories[this.activeCategory].name == 'PS5'"
                  >₹ {{ payableAmount }}
                </span>
                <span
                  class="detail-value"
                  v-show="this.categories[this.activeCategory].name == 'PC'"
                  >₹
                  {{ payableAmountPc }}
                </span>
                <span
                  class="detail-value"
                  v-show="
                    this.categories[this.activeCategory].name == 'VR Racing'
                  "
                  >₹
                  {{ payableAmountPc }}
                </span>
                <span
                  class="detail-value"
                  v-show="
                    this.categories[this.activeCategory].name == '⁠Cricket VR'
                  "
                  >₹
                  {{ payableAmountPc }}
                </span> -->
                <span class="detail-value">₹ {{ payableAmountDynamic }}</span>
              </div>
              <Button
                label="Pay now"
                icon="pi pi-check"
                class="pay-button"
                @click="opneQrSubmitBooking"
              />
            </div>
          </div>
          <Dialog
            v-model:visible="showQrDialog"
            modal
            header="Scan to Pay"
            :style="{ width: '30rem', color: '#fff' }"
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
    </section>

    <!-- How to Join Section -->
    <section class="how-to-join animate-hidden">
      <div class="container">
        <h2 class="section-title">How to Join the Fun</h2>
        <div class="steps-container">
          <div class="step animate-hidden-left">
            <h3 class="step-title">Pick Your Slot</h3>
            <p class="step-desc">
              Top-tier rigs with RTX graphics & high-refresh monitors.
            </p>
          </div>
          <div class="step animate-hidden-right">
            <h3 class="step-title">Set Up</h3>
            <p class="step-desc">
              Top-tier rigs with RTX graphics & high-refresh monitors.
            </p>
          </div>
          <div class="step animate-hidden-left">
            <h3 class="step-title">Game On</h3>
            <p class="step-desc">
              Top-tier rigs with RTX graphics & high-refresh monitors.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- The Vibe Section -->
    <!-- <section class="the-vibe" id="gallery">
      <div class="container">
        <h2 class="section-title">The Vibe</h2>
        <div class="gallery-grid">
          <img
            v-for="(photo, index) in galleryImages"
            :key="index"
            :src="photo.image"
            :alt="`Gallery Image ${index + 1}`"
            class="gallery-img"
          />
        </div>
      </div>
    </section> -->
    <div class="vibe-container relative animate-hidden">
      <div class="zigzag-background"></div>
      <div class="content relative z-10 p-4">
        <h1 class="main-title text-4xl font-bold text-white text-center mb-6">
          The Vibe
        </h1>
        <div class="photo-grid">
          <div class="auto-scroll">
            <div
              v-for="(photo, index) in loopedGalleryImages"
              :key="index"
              class="photo-card inline-block"
              :style="{ animationDelay: `${index * 0.1}s` }"
            >
              <img
                :src="photo.image"
                :alt="`Gallery Image ${index + 1}`"
                class="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Membership Section -->
    <section class="contact" id="contact">
      <div class="container">
        <h2 class="section-title">Our Plans</h2>
        <!-- <div class="membership-section plans-slider-wrapper"> -->
        <!-- <div
            class="plans-section"
            v-if="plans.length > 0"
            ref="categoriesContainer"
          >
            <div class="plans-grid">
              <div
                v-for="(plan, index) in plans"
                :key="index"
                class="plan-card"
              >
                <h2 class="mt-4 heading-title">
                  {{ plan.title.toUpperCase() }}
                </h2>
                <ul class="desc mt-3 px-3">
                  <li
                    class="my-3 mx-3 flex justify-content-between"
                    v-for="(feature, i) in plan.description"
                    :key="i"
                  >
                    <span>{{ feature }}</span
                    ><i class="cir-icon pi pi-check-circle"></i>
                  </li>
                </ul>
                <hr class="my-4" />
                <div class="price-section my-3">
                  <span v-if="plan.discount">
                    <span class="price"
                      >₹ {{ discountedPrice(plan.price, plan.discount) }}</span
                    >
                    <span class="old-price">₹ {{ plan.price }}</span>
                  </span>
                  <span v-else class="price">₹ {{ plan.price }}</span>
                </div>
                <Button @click="BuyNow(plan)" label="Buy Now" class="buy-btn" />
              </div>
            </div>
          </div>
          <div v-else class="plans-section text-center py-6">
            <p class="text-lg font-semibold">No plans available</p>
          </div> -->
        <MembershipUser />
      </div>
    </section>

    <!-- Contact Section -->
    <section class="contact pb-6 animate-hidden" id="contact">
      <div class="container">
        <h2 class="section-title">Contact Us</h2>
        <div class="contact-section">
          <div class="contact-container">
            <div class="contact-info animate-hidden-left">
              <span class="join-text">JOIN US NOW!</span>
              <h2 class="main-heading">
                PLAY, COMPETE, AND WIN AT <br />
                GODGreek
              </h2>
              <p class="info-text">
                GodGreek. Secure your slot today and enjoy Next level games
              </p>
            </div>
            <form class="contact-form animate-hidden-right">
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
              <div class="submit-sml-btn">
                <button type="submit" class="submit-btn">Submit</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import moment from "moment";
import MembershipUser from "../Membership/MembershipUser.vue";

export default {
  name: "GodGreekGamingWebsite",
  components: {
    MembershipUser,
  },
  data() {
    return {
      plans: [],
      user: this.$store.state.userInfo.name,
      token: this.$store.state.userToken,
      loginDialog: false,
      form: {
        name: "",
        email: "",
        message: "",
      },
      activeCategory: 0,
      phone: this.$store.state.userInfo.phone,
      sdate: new Date(),
      stime: null,
      etime: null,
      slot: [],
      selecetdGamePrice: null,
      selecetdGameName: null,
      selectedSlot: null,
      showPersonVisible: false,
      showCalTime: false,
      showPcScreen: false,
      showBookingDetails: false,
      games: [],
      galleryImages: [], // New data property for gallery images
      categories: [],
      showDialog: false,
      selectedGame: null,
      selectedPerson: 1,
      PersonNo: 1,
      selectedSeats: [],
      showQrDialog: false,
      disc: "",
      showTvScreen: false,
      tvScreenSize: null,
      tvScreenOptions: [55, 65],
      bookedSlots: [],
      formattedDate: null,
      selectedPc: "",
      pcCountData: {},
      pcCountByDate: {},
      priceMap: {},
      verifying: false,
      intervalId: null,
      disableNextBtn: false,
      expandedTitles: {},
      slotStartTime: null,
      slotEndTime: null,
    };
  },
  computed: {
    priceDetailText() {
      const categoryName =
        this.selectedGame?.category?.name ||
        this.categories[this.activeCategory]?.name;

      // STATIC PRICING
      let mainPersonPrice;
      console.log(this.tvScreenSize);
      if (this.tvScreenSize === 55) {
        mainPersonPrice = 100;
      } else if (this.tvScreenSize === 65) {
        mainPersonPrice = 120;
      } else {
        mainPersonPrice = this.mainPersonPrice; // Fallback to existing value
      }

      if (categoryName === "PS5") {
        return `₹ ${mainPersonPrice} (Main) + ₹ ${this.extraPersonPrice} (${
          this.PersonNo - 1
        } others)`;
      } else {
        return `₹ ${this.computedPricePc} * ${this.PersonNo} person`;
      }

      //    DYNAMIC PRICING

      // if (categoryName === "PS5") {
      //   return `₹ ${this.mainPersonPrice} (Main) + ₹ ${
      //     this.extraPersonPrice
      //   } (${this.PersonNo - 1} others)`;
      // } else {
      //   return `₹ ${this.computedPricePc} * ${this.PersonNo} person`;
      // }
    },

    payableAmountDynamic() {
      const activeCategoryObj = this.categories[this.activeCategory];
      if (!activeCategoryObj) return 0;

      return activeCategoryObj.name === "PS5"
        ? this.payableAmount
        : this.payableAmountPc;
    },
    isWeekend() {
      if (
        !this.sdate ||
        !moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"], true).isValid()
      ) {
        console.log("Invalid or missing date in isWeekend, returning false");
        return false;
      }
      const selectedDate = moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"]);
      const isWeekend = selectedDate.day() === 0 || selectedDate.day() === 6;

      return isWeekend;
    },
    extraAmount() {
      if (!this.slot.length) {
        return 0;
      }
      if (
        !this.sdate ||
        !moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"], true).isValid()
      ) {
        return 0;
      }
      const selectedDate = moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"]);
      const isWeekend = selectedDate.day() === 0 || selectedDate.day() === 6;
      let extra = 0;
      if (this.tvScreenSize === 43) {
        extra = isWeekend ? 100 : 80;
      } else if (this.tvScreenSize === 55) {
        extra = 80;
      } else if (this.tvScreenSize === 65) {
        extra = 100;
      }
      return extra;
    },
    computedPricePc() {
      if (
        !this.sdate ||
        !moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"], true).isValid()
      ) {
        this.$toast.add({
          severity: "error",
          summary: "Invalid Date",
          detail: "Please select a valid date",
          life: 3000,
        });
        return 0;
      }
      const selectedDate = moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"]);
      const isWeekend = selectedDate.day() === 0 || selectedDate.day() === 6;
      if (!this.selectedGame || !this.selectedGame.price) {
        this.$toast.add({
          severity: "error",
          summary: "No Game Selected",
          detail: "Please select a game",
          life: 3000,
        });
        return 0;
      }
      const price = parseFloat(this.selectedGame.price);
      const weekendPrice = this.selectedGame.weekend_price
        ? parseFloat(this.selectedGame.weekend_price)
        : price;
      const selectedPrice = isWeekend ? weekendPrice : price;
      return selectedPrice;
    },
    payableAmountPc() {
      const baseAmount =
        this.computedPricePc * this.PersonNo * this.slot.length;
      const totalAmount = this.extraAmount
        ? baseAmount + parseFloat(this.extraAmount)
        : baseAmount;
      return totalAmount;
    },
    mainPersonPrice() {
      if (
        !this.slot.length ||
        !this.tvScreenSize ||
        !this.priceMap[this.tvScreenSize]
      ) {
        return this.selecetdGamePrice || 0;
      }

      const day = new Date(this.sdate).getDay();
      const isWeekend = day === 0 || day === 6;
      const priceData = this.priceMap[this.tvScreenSize];

      return isWeekend ? priceData.weekend_price : priceData.price;
    },
    extraPersonPrice() {
      if (
        !this.slot.length ||
        !this.tvScreenSize ||
        !this.priceMap[this.tvScreenSize] ||
        this.PersonNo <= 1
      ) {
        return 0;
      }

      const day = new Date(this.sdate).getDay();
      const isWeekend = day === 0 || day === 6;
      const priceData = this.priceMap[this.tvScreenSize];

      return (
        (this.PersonNo - 1) *
        (isWeekend
          ? priceData.extra_weekend_price
          : priceData.extra_weekday_price)
      );
    },
    payableAmount() {
      if (!this.slot.length || !this.PersonNo) {
        return 0;
      }

      const activeCategoryObj = this.categories[this.activeCategory];
      if (!activeCategoryObj) {
        return 0;
      }

      let total = 0;
      if (
        activeCategoryObj.name === "PS5" &&
        this.tvScreenSize &&
        this.priceMap[this.tvScreenSize]
      ) {
        const day = new Date(this.sdate).getDay();
        const isWeekend = day === 0 || day === 6;
        const priceData = this.priceMap[this.tvScreenSize];

        //STATIC MainPrice
        let mainPrice;
        if (this.tvScreenSize === 55) {
          mainPrice = 100;
        } else if (this.tvScreenSize === 65) {
          mainPrice = 120;
        } else {
          mainPrice = isWeekend ? priceData.weekend_price : priceData.price;
        }

        //DYNAMIC MainPrice

        // const mainPrice = isWeekend ? priceData.weekend_price : priceData.price;

        const extraPrice = isWeekend
          ? priceData.extra_weekend_price
          : priceData.extra_weekday_price;

        total =
          (mainPrice + (this.PersonNo - 1) * extraPrice) * this.slot.length;
      } else {
        total = this.selecetdGamePrice * this.PersonNo * this.slot.length;
      }

      return total;
    },
    // buttonCount() {
    //   const activeCategoryObj = this.categories[this.activeCategory];
    //   console.log(activeCategoryObj.name, "activeCategoryObj");

    //   if (activeCategoryObj && activeCategoryObj.name === "PC") {
    //     console.log(activeCategoryObj);
    //     console.log(this.selectedGame,"selected games");

    //     return 6;
    //   } else if (activeCategoryObj && activeCategoryObj.name === "PS5") {
    //     return 4;
    //   } else if (activeCategoryObj && activeCategoryObj.name === "VR Racing") {
    //     return 1;
    //   } else if (
    //     activeCategoryObj &&
    //     activeCategoryObj.name === "⁠Cricket VR"
    //   ) {
    //     return 1;
    //   }
    //   return 6;
    // },
    buttonCount() {
      const activeCategoryObj = this.categories[this.activeCategory];

      if (
        activeCategoryObj &&
        this.selectedGame &&
        activeCategoryObj.id === this.selectedGame.category._id
      ) {
        return parseInt(activeCategoryObj.cat_person) || 6;
      }

      return 6;
    },
    // pcCount() {
    //   if (this.tvScreenSize === 43) {
    //     return 1;
    //   } else if (this.tvScreenSize === 55) {
    //     return 3;
    //   } else if (this.tvScreenSize === 65) {
    //     return 1;
    //   } else {
    //     return 0;
    //   }
    // },
    // pcButtons() {
    //   if (!this.tvScreenSize) return [];

    //   const occupiedIndex = Number(
    //     this.pcCountData?.[String(this.tvScreenSize)] || 0
    //   );
    //   const totals = { 43: 1, 55: 3, 65: 1 };
    //   const total = totals[this.tvScreenSize] ?? 0;

    //   return Array.from({ length: total }, (_, i) => {
    //     const seatNo = i + 1;
    //     return {
    //       id: seatNo,
    //       disabled: occupiedIndex !== 0 && seatNo >= occupiedIndex,
    //     };
    //   });
    // },
    // pcButtons() {
    //   if (!this.tvScreenSize) return [];

    //   const occupiedIndex = Number(
    //     this.pcCountData?.[String(this.tvScreenSize)] || 0
    //   );
    //   const totals = { 43: 1, 55: 3, 65: 1 };
    //   const total = totals[this.tvScreenSize] ?? 0;

    //   return Array.from({ length: total }, (_, i) => {
    //     const seatNo = i + 1;
    //     let disabled;
    //     if (occupiedIndex === total) {
    //       disabled = true;
    //     } else if (occupiedIndex === 0) {
    //       disabled = false;
    //     } else if (occupiedIndex === 1) {
    //       disabled = seatNo === 1;
    //     } else if (occupiedIndex === 2) {
    //       disabled = seatNo >= 2;
    //     } else {
    //       disabled = false;
    //     }
    //     return {
    //       id: seatNo,
    //       disabled,
    //     };
    //   });
    // },
    pcButtons() {
      if (!this.tvScreenSize) return [];

      // pick date key
      const dateToUse = this.formattedDate || moment().format("YYYY-MM-DD");

      console.log("dateToUse=", dateToUse);

      // get booked count for that date & tv size
      const occupiedIndex = Number(
        this.pcCountByDate?.[dateToUse]?.[String(this.tvScreenSize)] || 0
      );

      console.log("occupiedIndex=", occupiedIndex);

      const totals = { 43: 1, 55: 3, 65: 1 };
      const total = totals[this.tvScreenSize] ?? 0;

      console.log("total=", total);

      return Array.from({ length: total }, (_, i) => {
        const seatNo = i + 1;

        let disabled = false;

        if (occupiedIndex === 0) {
          // No seats booked, all enabled
          disabled = false;
        } else if (occupiedIndex === total) {
          // All booked, all disabled
          disabled = true;
        } else if (occupiedIndex === 1) {
          // One booked → disable seat 3
          disabled = seatNo === 3;
        } else if (occupiedIndex === 2) {
          // Two booked → disable seat 2 & 3
          disabled = seatNo >= 2;
        }

        return {
          id: seatNo,
          disabled,
        };
      });
    },
    displayTime() {
      if (!this.slot || this.slot.length === 0) {
        return "-";
      }

      const firstStart = this.slot[0].starttime;
      const lastEnd = this.slot[this.slot.length - 1].endtime;

      return `${firstStart} To ${lastEnd}`;
    },
    loopedGalleryImages() {
      return [...this.galleryImages, ...this.galleryImages];
    },
    loopedCategories() {
      return [...this.categories, ...this.categories];
    },
    // filteredSlots() {
    //   const allSlots = [
    //     { start: "12:00 PM", end: "01:00 PM" },
    //     { start: "01:00 PM", end: "02:00 PM" },
    //     { start: "02:00 PM", end: "03:00 PM" },
    //     { start: "03:00 PM", end: "04:00 PM" },
    //     { start: "04:00 PM", end: "05:00 PM" },
    //     { start: "05:00 PM", end: "06:00 PM" },
    //     { start: "06:00 PM", end: "07:00 PM" },
    //     { start: "07:00 PM", end: "08:00 PM" },
    //     { start: "08:00 PM", end: "09:00 PM" },
    //     { start: "09:00 PM", end: "10:00 PM" },
    //     { start: "10:00 PM", end: "11:00 PM" },
    //     { start: "11:00 PM", end: "12:00 AM" },
    //     { start: "12:00 AM", end: "01:00 AM" },
    //     { start: "01:00 AM", end: "02:00 AM" },
    //     { start: "02:00 AM", end: "03:00 AM" },
    //     { start: "03:00 AM", end: "04:00 AM" },
    //   ];

    //   let availableSlots = allSlots;

    //   if (this.sdate) {
    //     const selectedDate = new Date(this.sdate);
    //     const now = new Date();

    //     if (
    //       selectedDate.getDate() === now.getDate() &&
    //       selectedDate.getMonth() === now.getMonth() &&
    //       selectedDate.getFullYear() === now.getFullYear()
    //     ) {
    //       availableSlots = availableSlots.filter((slot) => {
    //         const [hour, minutePart] = slot.start.split(":");
    //         const minute = parseInt(minutePart.slice(0, 2));
    //         const isPM = slot.start.includes("PM");
    //         let slotHour = parseInt(hour);
    //         if (isPM && slotHour !== 12) slotHour += 12;
    //         if (!isPM && slotHour === 12) slotHour = 0;

    //         const slotTime = new Date();
    //         slotTime.setHours(slotHour, minute, 0, 0);

    //         return slotTime > now;
    //       });
    //     }
    //   }

    //   const selectedDateStr = moment(this.sdate).format("YYYY-MM-DD");

    //   return availableSlots.map((slot) => {
    //     const isBooked = this.bookedSlots.some(
    //       (b) =>
    //         b.start === slot.start &&
    //         b.end === slot.end &&
    //         b.date === selectedDateStr
    //     );
    //     return { ...slot, disabled: isBooked };
    //   });
    // },
    filteredSlots() {
      // Function to dynamically generate time slots between startTime and endTime
      const generateTimeSlots = (startTime, endTime) => {
        const slots = [];
        let current = moment(startTime, "hh:mm A");
        const end = moment(endTime, "hh:mm A");

        // If end time is before start time, assume it's the next day
        if (end.isBefore(current)) {
          end.add(1, "day");
        }

        // Generate hourly slots
        while (current.isBefore(end)) {
          const nextTime = moment(current).add(1, "hour");
          slots.push({
            start: current.format("hh:mm A"),
            end: nextTime.format("hh:mm A"),
          });
          current = nextTime;
        }

        return slots;
      };

      // Use default values if slotStartTime or slotEndTime are not set
      const defaultStartTime = "09:00 AM";
      const defaultEndTime = "01:00 AM";
      const slotStartTime = this.slotStartTime || defaultStartTime;
      const slotEndTime = this.slotEndTime || defaultEndTime;

      // Generate dynamic allSlots based on input times
      let allSlots = generateTimeSlots(slotStartTime, slotEndTime);

      let availableSlots = allSlots;

      if (this.sdate) {
        const selectedDate = new Date(this.sdate);
        const now = new Date();

        if (
          selectedDate.getDate() === now.getDate() &&
          selectedDate.getMonth() === now.getMonth() &&
          selectedDate.getFullYear() === now.getFullYear()
        ) {
          availableSlots = availableSlots.filter((slot) => {
            const [hour, minutePart] = slot.start.split(":");
            const minute = parseInt(minutePart.slice(0, 2));
            const isPM = slot.start.includes("PM");
            let slotHour = parseInt(hour);
            if (isPM && slotHour !== 12) slotHour += 12;
            if (!isPM && slotHour === 12) slotHour = 0;

            const slotTime = new Date();
            slotTime.setHours(slotHour, minute, 0, 0);

            return slotTime > now;
          });
        }
      }

      const selectedDateStr = moment(this.sdate).format("YYYY-MM-DD");

      return availableSlots.map((slot) => {
        const isBooked = this.bookedSlots.some(
          (b) =>
            b.start === slot.start &&
            b.end === slot.end &&
            b.date === selectedDateStr
        );
        return { ...slot, disabled: isBooked };
      });
    },
  },
  async mounted() {
    this.getCategory();
    this.getMembership();
    this.getGalleryImages();
    this.setupIntersectionObserver();
  },
  methods: {
    toggleFullTitle(gameId) {
      this.expandedTitles[gameId] = !this.expandedTitles[gameId];
    },
    setupIntersectionObserver() {
      const observerOptions = {
        root: null,
        threshold: 0.1,
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-visible");
            observer.unobserve(entry.target);
          }
        });
      }, observerOptions);

      const animatedSections = document.querySelectorAll(
        ".animate-hidden, .animate-hidden-left, .animate-hidden-right"
      );
      animatedSections.forEach((section) => observer.observe(section));
    },
    async getGalleryImages() {
      try {
        const response = await APIService.get("gallery/get?status=true");
        if (response.data.success && Array.isArray(response.data.data)) {
          this.galleryImages = response.data.data.map((item) => ({
            image: item.image,
            alt: `Gallery Image ${item._id}`,
          }));
        } else {
          this.galleryImages = [];
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to fetch gallery images",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error fetching gallery images:", error);
        this.galleryImages = [];
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching gallery images",
          life: 3000,
        });
      }
    },
    slotWiseDateSelection() {
      this.formattedDate = moment(this.sdate).format("YYYY-MM-DD");

      console.log(this.formattedDate);

      const activeCategoryObj = this.categories[this.activeCategory];

      if (!activeCategoryObj) return;

      if (activeCategoryObj.name === "PC") {
        this.fetchBookedSlotsPC(activeCategoryObj.id);
      }

      if (activeCategoryObj.name === "PS5" && this.tvScreenSize) {
        this.fetchBookedSlotsPS(this.tvScreenSize);
      }
      if (activeCategoryObj.name === "VR Race") {
        this.fetchBookedSlotsVR(activeCategoryObj.id);
      }
      if (activeCategoryObj.name === "⁠Cricket VR") {
        this.fetchBookedSlotsVR(activeCategoryObj.id);
      }
      if (activeCategoryObj.name === 'PS5 Solo (43")') {
        this.fetchBookedSlotsVR(activeCategoryObj.id);
      }
      this.dateWiseSlotTime();
    },
    resetBookingData() {
      this.showBookingDetails = false;
      this.showPcScreen = false;
      this.showCalTime = false;
      this.showPersonVisible = false;
      this.showDialog = false;
      this.slot = [];
      this.selectedGame = null;
      this.PersonNo = 1;
      this.selectedSeats = [];
      this.sdate = new Date();
      this.stime = null;
      this.etime = null;
      this.selecetdGamePrice = null;
      this.selecetdGameName = null;
      this.selectedSlot = null;
      this.tvScreenSize = null;
      this.selectedPc = "";
    },
    goBackPayment() {
      this.showBookingDetails = false;
      this.slot = [];
      this.selectedGame = null;
      this.PersonNo = null;
      this.selectedPerson = 1;
      this.selectedSeats = [];
      this.sdate = new Date();
      this.tvScreenSize = null;
      this.showCalTime = true;
    },
    goBackDateTime() {
      this.showCalTime = false;
      this.showPersonVisible = true;
      this.tvScreenSize = null;
      this.PersonNo = null;
      this.slot = [];
      this.selectedPerson = 1;
    },
    // onPrecess() {
    //   this.showBookingDetails = true;
    //   this.showPcScreen = false;
    //   console.log("Selected Seats:", this.selectedSeats);
    // },
    onPrecessTvScreen() {
      if (!this.tvScreenSize) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please select a TV screen size.",
          life: 3000,
        });
        return;
      }

      this.showCalTime = true;
      this.showTvScreen = false;
      this.fetchBookedSlotsPS(this.tvScreenSize);
    },
    onPrecessPc() {
      if (!this.tvScreenSize) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please select a TV screen size.",
          life: 3000,
        });
        return;
      }
      // this.selectedPc
      this.showCalTime = false;
      this.showPcScreen = false;
      this.showBookingDetails = true;
    },
    async dateWiseSlotTime() {
      try {
        const dateToUse = this.formattedDate || moment().format("YYYY-MM-DD");

        const res = await APIService.get(
          `bookingslot/get?startdate=${dateToUse}&enddate=${dateToUse}`
        );

        if (res.data.success && res.data.data.length > 0) {
          const slotData = res.data.data[0]; // first slot from response
          const slotStartTime = slotData.starttime;
          const slotEndTime = slotData.endtime;

          // store in component
          this.slotStartTime = slotStartTime;
          this.slotEndTime = slotEndTime;

          console.log("Slot Start Time:", slotStartTime);
          console.log("Slot End Time:", slotEndTime);
        } else {
          // no slots found for this date
          this.slotStartTime = null;
          this.slotEndTime = null;
        }
      } catch (err) {
        console.error("Error fetching date-wise slot time:", err);
        this.slotStartTime = null;
        this.slotEndTime = null;
      }
    },

    async fetchBookedSlotsPC(categoryId) {
      try {
        const dateToUse = this.formattedDate || moment().format("YYYY-MM-DD");
        const res = await APIService.get(
          `booking/get/category/one?category=${categoryId}&startdate=${dateToUse}&enddate=${dateToUse}`
        );

        if (res.data.success && res.data.data.length > 0) {
          const allSlots = res.data.data.flatMap((bookingData) =>
            bookingData.slots.map((slot) => ({
              start: slot.starttime,
              end: slot.endtime,
              date: bookingData.date,
            }))
          );

          this.bookedSlots = Array.from(
            new Map(
              allSlots.map((slot) => [
                `${slot.start}-${slot.end}-${slot.date}`,
                slot,
              ])
            ).values()
          );
        } else {
          this.bookedSlots = [];
        }
      } catch (err) {
        console.error("Error fetching PC booked slots:", err);
        this.bookedSlots = [];
      }
    },
    async fetchBookedSlotsPS(screenSize) {
      try {
        const dateToUse = this.formattedDate || moment().format("YYYY-MM-DD");
        const res = await APIService.get(
          `booking/get/screensize?screensize=${screenSize}&startdate=${dateToUse}&enddate=${dateToUse}`
        );

        if (res.data.success) {
          this.pcCountByDate = res.data.pcCountByDate || {};
          this.pcCountData = res.data.pcCount || {};
          this.priceMap = res.data.priceMap || {};

          let slots = [];
          res.data.data.forEach((entry) => {
            if (entry.slots && entry.slots.length > 0) {
              slots.push(
                ...entry.slots.map((s) => ({
                  start: s.starttime,
                  end: s.endtime,
                  date: entry.date,
                }))
              );
            } else {
              slots.push({
                start: entry.starttime,
                end: entry.endtime,
                date: entry.date,
              });
            }
          });

          this.bookedSlots = Array.from(
            new Map(
              slots.map((slot) => [
                `${slot.start}-${slot.end}-${slot.date}`,
                slot,
              ])
            ).values()
          );
        } else {
          this.bookedSlots = [];
          this.pcCountData = res.data.pcCount || {};
          this.pcCountByDate = res.data.pcCountByDate || {};
          this.priceMap = res.data.priceMap || {};
        }
      } catch (err) {
        console.error("Error fetching PS booked slots:", err);
        this.bookedSlots = [];
        this.pcCountData = {};
        this.priceMap = {};
        this.pcCountByDate = {};
      }
    },
    async fetchDisableSystemPS(screenSize) {
      try {
        const dateToUse = this.formattedDate || moment().format("YYYY-MM-DD");
        const firstStart = moment(this.slot[0].starttime, [
          "hh:mm A",
          "HH:mm",
        ]).format("HH:mm");
        const lastEnd = moment(this.slot[this.slot.length - 1].endtime, [
          "hh:mm A",
          "HH:mm",
        ]).format("HH:mm");

        console.log("firstStart=", firstStart);
        console.log("lastEnd=", lastEnd);

        const res = await APIService.get(
          `booking/get/screensize?screensize=${screenSize}&startdate=${dateToUse}&enddate=${dateToUse}&starttime=${firstStart}&endtime=${lastEnd}`
        );

        if (res.data.success) {
          this.pcCountByDate = res.data.pcCountByDate || {};
          this.pcCountData = res.data.pcCount || {};
          this.priceMap = res.data.priceMap || {};

          let slots = [];
          res.data.data.forEach((entry) => {
            if (entry.slots && entry.slots.length > 0) {
              slots.push(
                ...entry.slots.map((s) => ({
                  start: s.starttime,
                  end: s.endtime,
                  date: entry.date,
                }))
              );
            } else {
              slots.push({
                start: entry.starttime,
                end: entry.endtime,
                date: entry.date,
              });
            }
          });

          this.bookedSlots = Array.from(
            new Map(
              slots.map((slot) => [
                `${slot.start}-${slot.end}-${slot.date}`,
                slot,
              ])
            ).values()
          );
        } else {
          this.bookedSlots = [];
          this.pcCountData = res.data.pcCount || {};
          this.pcCountByDate = res.data.pcCountByDate || {};
          this.priceMap = res.data.priceMap || {};
        }
      } catch (err) {
        console.error("Error fetching PS booked slots:", err);
        this.bookedSlots = [];
        this.pcCountData = {};
        this.priceMap = {};
        this.pcCountByDate = {};
      }
    },
    async fetchBookedSlotsVR(categoryId) {
      try {
        const dateToUse = this.formattedDate || moment().format("YYYY-MM-DD");
        const res = await APIService.get(
          `booking/get/category/one?category=${categoryId}&startdate=${dateToUse}&enddate=${dateToUse}`
        );

        if (res.data.success && res.data.data.length > 0) {
          const allSlots = res.data.data.map((bookingData) => ({
            start: bookingData.slot.starttime,
            end: bookingData.slot.endtime,
            date: bookingData.date,
          }));

          this.bookedSlots = Array.from(
            new Map(
              allSlots.map((slot) => [
                `${slot.start}-${slot.end}-${slot.date}`,
                slot,
              ])
            ).values()
          );
        } else {
          this.bookedSlots = [];
        }
      } catch (err) {
        console.error("Error fetching booked slots:", err);
        this.bookedSlots = [];
      }
    },
    goBackTimeSlot() {
      this.showCalTime = false;
      this.showPersonVisible = true;
      this.slot = [];
    },
    DateTimeNext() {
      if (this.slot.length === 0 || this.slot === null) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please select a time slot & date.",
          life: 3000,
        });
        return;
      }
      this.showCalTime = false;
      this.showDialog = false;
      this.sdate = moment(this.sdate).format("YYYY-MM-DD");
      this.showBookingDetails = true;

      // const activeCategoryObj = this.categories[this.activeCategory];

      // if (!activeCategoryObj) return;
      // if (activeCategoryObj.name === "PS5" && this.tvScreenSize) {
      //   this.showPcScreen = true;
      //   this.fetchDisableSystemPS(this.tvScreenSize);
      // } else {
      //   this.showBookingDetails = true;
      // }
    },

    // async toggleSlot(startTime, endTime) {
    //   const slotOrder = [
    //     ["12:00 PM", "01:00 PM"],
    //     ["01:00 PM", "02:00 PM"],
    //     ["02:00 PM", "03:00 PM"],
    //     ["03:00 PM", "04:00 PM"],
    //     ["04:00 PM", "05:00 PM"],
    //     ["05:00 PM", "06:00 PM"],
    //     ["06:00 PM", "07:00 PM"],
    //     ["07:00 PM", "08:00 PM"],
    //     ["08:00 PM", "09:00 PM"],
    //     ["09:00 PM", "10:00 PM"],
    //     ["10:00 PM", "11:00 PM"],
    //     ["11:00 PM", "12:00 AM"],
    //     ["12:00 AM", "01:00 AM"],
    //     ["01:00 AM", "02:00 AM"],
    //     ["02:00 AM", "03:00 AM"],
    //     ["03:00 AM", "04:00 AM"],
    //   ];
    //   const slotIndex = this.slot.findIndex(
    //     (s) => s.starttime === startTime && s.endtime === endTime
    //   );
    //   if (slotIndex > -1) {
    //     this.slot.splice(slotIndex, 1);
    //   } else {
    //     const newSlotIndex = slotOrder.findIndex(
    //       (s) => s[0] === startTime && s[1] === endTime
    //     );
    //     if (this.slot.length > 0) {
    //       const selectedIndexes = this.slot.map((s) =>
    //         slotOrder.findIndex(
    //           (sl) => sl[0] === s.starttime && sl[1] === s.endtime
    //         )
    //       );
    //       const minIndex = Math.min(...selectedIndexes);
    //       const maxIndex = Math.max(...selectedIndexes);
    //       if (newSlotIndex !== minIndex - 1 && newSlotIndex !== maxIndex + 1) {
    //         this.$toast.add({
    //           severity: "error",
    //           summary: "Error",
    //           detail: "Select Time Slot in Sequence.",
    //           life: 3000,
    //         });
    //         return;
    //       }
    //     }
    //     this.slot.push({ starttime: startTime, endtime: endTime });
    //   }
    //   if (this.slot.length > 0) {
    //     this.starttime = this.slot[0].starttime;
    //     this.endtime = this.slot[this.slot.length - 1].endtime;
    //     const activeCategoryObj = this.categories[this.activeCategory];
    //     if (activeCategoryObj && activeCategoryObj.name === "PC") {
    //       const payload = {
    //         category: activeCategoryObj.id, // category id
    //         startdate: moment(this.sdate).format("YYYY-MM-DD"),
    //         slots: this.slot,
    //         person: String(this.PersonNo),
    //       };
    //       try {
    //         const response = await APIService.post("booking/search", payload);
    //         if (response.data.message) {
    //           this.disableNextBtn = true;
    //           this.$toast.add({
    //             severity: "warn",
    //             summary: "Warning",
    //             detail: response.data.message,
    //             life: 10000,
    //           });
    //         } else {
    //           this.disableNextBtn = false;
    //         }
    //       } catch (error) {
    //         this.disableNextBtn = true;
    //         this.$toast.add({
    //           severity: "error",
    //           summary: "Error",
    //           detail: "An error occurred while search the booking",
    //           life: 3000,
    //         });
    //       }
    //     }
    //   } else {
    //     this.starttime = null;
    //     this.endtime = null;
    //   }
    // },

    async toggleSlot(startTime, endTime) {
      // Function to dynamically generate time slots between startTime and endTime
      const generateTimeSlots = (startTime, endTime) => {
        const slots = [];
        let current = moment(startTime, "hh:mm A");
        const end = moment(endTime, "hh:mm A");

        // If end time is before start time, assume it's the next day
        if (end.isBefore(current)) {
          end.add(1, "day");
        }

        // Generate hourly slots
        while (current.isBefore(end)) {
          const nextTime = moment(current).add(1, "hour");
          slots.push([current.format("hh:mm A"), nextTime.format("hh:mm A")]);
          current = nextTime;
        }

        return slots;
      };

      // Use default values if slotStartTime or slotEndTime are not set
      const defaultStartTime = "09:00 AM";
      const defaultEndTime = "01:00 AM";
      const slotStartTime = this.slotStartTime || defaultStartTime;
      const slotEndTime = this.slotEndTime || defaultEndTime;

      // Generate dynamic slotOrder based on input times
      const slotOrder = generateTimeSlots(slotStartTime, slotEndTime);

      const slotIndex = this.slot.findIndex(
        (s) => s.starttime === startTime && s.endtime === endTime
      );
      if (slotIndex > -1) {
        this.slot.splice(slotIndex, 1);
      } else {
        const newSlotIndex = slotOrder.findIndex(
          (s) => s[0] === startTime && s[1] === endTime
        );
        if (this.slot.length > 0) {
          const selectedIndexes = this.slot.map((s) =>
            slotOrder.findIndex(
              (sl) => sl[0] === s.starttime && sl[1] === s.endtime
            )
          );
          const minIndex = Math.min(...selectedIndexes);
          const maxIndex = Math.max(...selectedIndexes);
          if (newSlotIndex !== minIndex - 1 && newSlotIndex !== maxIndex + 1) {
            this.$toast.add({
              severity: "error",
              summary: "Error",
              detail: "Select Time Slot in Sequence.",
              life: 3000,
            });
            return;
          }
        }
        this.slot.push({ starttime: startTime, endtime: endTime });
      }
      if (this.slot.length > 0) {
        this.starttime = this.slot[0].starttime;
        this.endtime = this.slot[this.slot.length - 1].endtime;
        const activeCategoryObj = this.categories[this.activeCategory];
        if (activeCategoryObj && activeCategoryObj.name === "PC") {
          const payload = {
            category: activeCategoryObj.id,
            startdate: moment(this.sdate).format("YYYY-MM-DD"),
            slots: this.slot,
            person: String(this.PersonNo),
          };
          try {
            const response = await APIService.post("booking/search", payload);
            if (response.data.message) {
              this.disableNextBtn = true;
              this.$toast.add({
                severity: "warn",
                summary: "Warning",
                detail: response.data.message,
                life: 10000,
              });
            } else {
              this.disableNextBtn = false;
            }
          } catch (error) {
            this.disableNextBtn = true;
            this.$toast.add({
              severity: "error",
              summary: "Error",
              detail: "An error occurred while search the booking",
              life: 3000,
            });
          }
        }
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
    resetForm() {
      this.sdate = null;
      this.stime = null;
      this.etime = null;
      this.selectedSlot = null;
    },
    async opneQrSubmitBooking() {
      const activeCategoryObj = this.categories[this.activeCategory];
      let price = this.selecetdGamePrice * this.PersonNo * this.slot.length;

      if (
        activeCategoryObj.name === "PS5" &&
        this.tvScreenSize &&
        this.priceMap[this.tvScreenSize]
      ) {
        const day = new Date(this.sdate).getDay();
        const isWeekend = day === 0 || day === 6;
        const priceData = this.priceMap[this.tvScreenSize];

        const mainPrice = isWeekend ? priceData.weekend_price : priceData.price;
        const extraPrice = isWeekend
          ? priceData.extra_weekend_price
          : priceData.extra_weekday_price;

        price =
          (mainPrice + (this.PersonNo - 1) * extraPrice) * this.slot.length;
      }

      const paymentPayload = {
        gameid: this.selectedGame?._id,
        userid: this.$store.state.userInfo.id,
        amount: price * 100,
      };

      try {
        const response = await APIService.post(
          "game/create-payment",
          paymentPayload
        );

        if (response.data.success && response.data.checkoutUrl) {
          const orderId =
            response.data.merchantOrderId || response.data.orderid;
          localStorage.setItem("payment_orderId", orderId);

          const bookingPayload = {
            name: this.$store.state.userInfo.firstname,
            phone: this.$store.state.userInfo.phone,
            startdate: moment(this.sdate).format("YYYY-MM-DD"),
            person: String(this.PersonNo),
            slots: this.slot,
            game: this.selectedGame?._id,
            price: price,
          };
          if (this.tvScreenSize) {
            bookingPayload.screensize = this.tvScreenSize;
          }
          if (this.selectedPc) {
            bookingPayload.selected_pc = this.selectedPc;
          }

          localStorage.setItem(
            "booking_payload",
            JSON.stringify(bookingPayload)
          );

          window.location.href = response.data.checkoutUrl;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message || "Booking failed!",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Booking error:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "An error occurred while creating the booking",
          life: 3000,
        });
      }
    },

    logout() {
      this.showProfileMenu = false;
      // Clear token / user data
      localStorage.removeItem("userToken");
      this.$store.commit("setUserToken", null);
      this.$router.push("/login");
    },
    login() {
      this.$router.push("/login");
    },
    openDialog(game) {
      const token = this.$store.state.userToken;
      this.selecetdGameName = game.name;
      this.selecetdGamePrice = game.price;
      this.disc = game.description;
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
            cat_person: category.cat_person,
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
          `game/get?category=${categoryId}&status=true`
        );
        if (response.data.success) {
          this.games = response.data.data || [];
        } else {
          this.games = [];
        }
      } catch (error) {
        console.error(error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to fetch games",
          life: 3000,
        });
      }
    },
    onSelectPersonForGame(n) {
      this.selectedPerson = n;
      this.$store.commit("setSelectedPerson", this.selectedPerson);
    },
    onNextPerson() {
      this.PersonNo = this.selectedPerson;
      this.showPersonVisible = false;
      // this.showCalTime = true;

      const activeCategoryObj = this.categories[this.activeCategory];
      if (activeCategoryObj && activeCategoryObj.name === "PS5") {
        this.showTvScreen = true;
      } else {
        this.showCalTime = true;
      }
      if (activeCategoryObj && activeCategoryObj.name === "PC") {
        this.fetchBookedSlotsPC(activeCategoryObj.id);
      }

      if (activeCategoryObj && activeCategoryObj.name === "VR Racing") {
        this.fetchBookedSlotsVR(activeCategoryObj.id);
      }
      if (activeCategoryObj && activeCategoryObj.name === "⁠Cricket VR") {
        this.fetchBookedSlotsVR(activeCategoryObj.id);
      }

      this.dateWiseSlotTime();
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
      if (!this.showBookingDetails) {
        this.selectedSeats = [];
      }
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
    discountedPrice(price, discount) {
      return (price - (price * discount) / 100).toFixed(1);
    },
    BuyNow(plan) {
      this.$router.push({
        name: "MembershipUserPayment",
        params: { id: plan._id },
      });
    },
  },
};
</script>

<style scoped>
.form-container {
  padding: 1rem;
}

.form-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-field {
  flex: 1;
  min-width: 0;
}

.form-field.full-width {
  flex: none;
  width: 100%;
}

@media (max-width: 600px) {
  .form-row {
    flex-direction: column;
    gap: 0.5rem;
  }

  .form-field {
    width: 100%;
  }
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

/* Global Styles */
* {
  margin: 0;
  box-sizing: border-box;
}

.gaming-website {
  background: #0e0e0e;
  color: #fff;
  font-family: "Barlow", sans-serif;
  line-height: 1.6;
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
  }

  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px;
  }
}

/* Hero Section */
.hero {
  position: relative;
  height: 717px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 86px;
  overflow: hidden;
  box-shadow: 0 0 168px rgba(255, 69, 0, 0.5);
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.hero-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
}

.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
  max-width: 800px;
  padding: 0 20px;
}

.hero-title {
  font-family: "Barlow", sans-serif;
  font-size: 48px;
  font-weight: 700;
  line-height: 70px;
  margin-bottom: 20px;
  color: #fff;
  white-space: nowrap;
}

.hero-subtitle {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 50px;
  color: #fff;
  line-height: 1.5;
  font-family: "Barlow", sans-serif;
}

.hero-buttons {
  display: flex;
  justify-content: center;
  gap: 30px;
  font-family: "Barlow", sans-serif;
}

.btn {
  padding: 20px;
  font-size: 16px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
}

.btn-primary {
  background: #e50914 !important;
  color: #fff !important;
  border: 2px solid #e50914 !important;
}

.btn-primary:hover {
  background: #b8070f !important;
  transform: translateY(-2px) !important;
}

.btn-secondary {
  background: #fff !important;
  color: #0a0a0a !important;
  border: 2px solid #e50914 !important;
  padding: 18px 50px;
}

.btn-secondary:hover {
  background: #e50914 !important;
  color: #fff !important;
  transform: translateY(-2px);
}

@media (max-width: 640px) {
  .hero {
    height: 500px;
  }

  .hero-content {
    max-width: 100%;
  }

  .hero-title {
    font-size: 32px;
    line-height: 1.2;
    white-space: wrap;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .hero-buttons {
    flex-direction: column;
    align-items: center;
  }
}

/* Why Choose Section */
.why-choose {
  padding: 80px 0;
  position: relative;
  background: #1a1a1a;
  box-shadow: 0 0 168px rgba(255, 69, 0, 0.5);
}

.why-choose-content {
  display: flex;
  align-items: center;
  gap: 37px;
}

.text-content {
  flex: 1;
  max-width: 655px;
}

.section-title {
  font-family: "Barlow", sans-serif;
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 30px;
  color: #fff;
  text-shadow: 2px 2px 10px rgba(255, 69, 0, 0.8);
}

.section-subtitle {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 40px;
  color: #fff;
  font-family: "Barlow", sans-serif;
}

.features-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.feature-row {
  display: flex;
  gap: 33px;
}

.feature-item {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  flex: 1;
}

.feature-icon {
  width: 50px;
  height: 50px;
  border: 2px solid #fff;
}

.feature-text {
  flex: 1;
}

.feature-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
  text-transform: capitalize;
  font-family: "Barlow", sans-serif;
}

.feature-desc {
  font-size: 14px;
  color: #b4b4b4;
  line-height: 20px;
  text-transform: capitalize;
  font-family: "Barlow", sans-serif;
}

.image-content {
  flex: 1;
}

.why-choose-img {
  width: 100%;
  height: auto;
  max-width: 666px;
}

@media (max-width: 991px) {
  .why-choose-content {
    flex-direction: column;
    text-align: center;
  }

  .feature-row {
    flex-direction: column;
    gap: 20px;
  }

  .section-title {
    font-size: 36px;
  }
}

@media (max-width: 640px) {
  .why-choose {
    padding: 40px 0;
  }

  .section-title {
    font-size: 28px;
  }

  .feature-item {
    flex-direction: row;
    text-align: left;
  }

  .feature-text {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
}

/* Latest Titles Section */
.latest-titles {
  padding: 80px 0;
  position: relative;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-header .section-title {
  margin-bottom: 30px;
}

.section-header .section-subtitle {
  max-width: 498px;
  margin: 0 auto;
}

.category-slider-wrapper {
  display: flex;
  align-items: center;
  position: relative;
  max-width: 100%;
  overflow: hidden;
}

.game-categories {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  flex: 1;
}

.game-categories::-webkit-scrollbar {
  display: none;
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

.games-showcase {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 30px;
  min-height: 300px;
  overflow-x: hidden;
}

.main-game-img {
  width: 621px;
  height: 526px;
  object-fit: cover;
  z-index: 2;
  position: relative;
}

.side-game-img {
  width: 246px;
  height: 340px;
  object-fit: cover;
  position: absolute;
  top: 186px;
}

.side-game-img.left {
  left: 0;
}

.side-game-img.right {
  right: 0;
}

@media (max-width: 1200px) {
  .games-showcase {
    height: auto;
    flex-direction: column;
    gap: 20px;
  }

  .side-game-img {
    position: relative;
    top: auto;
    left: auto;
    right: auto;
  }
}

@media (max-width: 640px) {
  .latest-titles {
    padding: 40px 0;
  }

  .game-categories {
    flex-direction: row;
    align-items: center;
  }

  .category-btn {
    padding: 15px 40px;
  }

  .main-game-img,
  .side-game-img {
    width: 100%;
    max-width: 400px;
  }
}

/* How to Join Section */
.how-to-join {
  padding: 80px 0;
  text-align: center;
}

.how-to-join .section-title {
  margin-bottom: 40px;
}

.steps-container {
  display: flex;
  justify-content: space-between;
  gap: 30px;
  margin-top: 40px;
}

.step {
  flex: 1;
  max-width: 407px;
}

.step-title {
  font-size: 24px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 10px;
  text-transform: capitalize;
  font-family: "Barlow", sans-serif;
}

.step-desc {
  font-size: 18px;
  color: #cacaca;
  line-height: 30px;
  text-transform: capitalize;
  font-family: "Barlow", sans-serif;
}

@media (max-width: 991px) {
  .steps-container {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 640px) {
  .how-to-join {
    padding: 40px 0;
  }
}

.the-vibe {
  padding: 80px 0;
  text-align: center;
  background: #1a1a1a;
  position: relative;
  box-shadow: inset 0 0 20px rgba(218, 17, 27, 0.5);
}

.the-vibe .section-title {
  font-size: 64px;
  margin-bottom: 40px;
  font-family: "Barlow", sans-serif;
  color: #fff;
  text-shadow: 2px 2px 10px rgba(218, 17, 27, 0.8);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 40px;
}

.gallery-img {
  width: 100%;
  height: 450px;
  object-fit: cover;
  border: 4px solid #da111b;
  transition: transform 0.3s ease;
  filter: brightness(90%);
}

.gallery-img:hover {
  transform: scale(1.05);
  filter: brightness(100%);
}

@media (max-width: 640px) {
  .the-vibe {
    padding: 40px 0;
  }

  .the-vibe .section-title {
    font-size: 40px;
  }

  .gallery-grid {
    grid-template-columns: 1fr;
  }
}

/* Contact Section */
.contact {
  padding: 0px;
}

.contact .section-title {
  text-align: center;
  font-size: 64px;
  letter-spacing: -3px;
  margin-bottom: 40px;
}

.contact-content {
  display: flex;
  gap: 90px;
  align-items: flex-start;
}

.contact-info {
  flex: 1;
}

.map-container {
  position: relative;
  margin-bottom: 40px;
}

.map-img {
  width: 100%;
  height: 551px;
  object-fit: cover;
}

.contact-details {
  display: flex;
  justify-content: space-between;
  gap: 40px;
  flex-wrap: wrap;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.contact-icon {
  width: 30px;
  height: 30px;
}

.contact-text h4 {
  font-size: 24px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 5px;
  font-family: "Barlow", sans-serif;
}

.contact-text p {
  font-size: 18px;
  color: #bdbdbd;
  font-family: "Barlow", sans-serif;
}

.contact-form {
  flex: 1;
  max-width: 550px;
}

.form-group {
  margin-bottom: 30px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 25px 24px;
  background: #fbfbfb;
  border: none;
  font-size: 20px;
  color: #615e5b;
  font-family: "Barlow", sans-serif;
}

.form-input {
  height: 74px;
}

.form-textarea {
  height: 150px;
  resize: vertical;
}

.form-submit {
  width: 100%;
  height: 76px;
  background: #da111b;
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: background 0.3s ease;
}

.form-submit:hover {
  background: #b8070f;
}

@media (max-width: 991px) {
  .contact-content {
    flex-direction: column;
    gap: 40px;
  }

  .contact-details {
    justify-content: center;
  }
}

@media (max-width: 640px) {
  .contact {
    padding: 40px 0;
  }

  .contact .section-title {
    font-size: 40px;
  }

  .contact-details {
    flex-direction: column;
    align-items: center;
  }

  .map-img {
    height: 300px;
  }
}

/* Responsive Design */
@media (max-width: 1200px) {
  .section-title {
    font-size: 36px;
  }
}

@media (max-width: 991px) {
  .section-title {
    font-size: 32px;
  }

  .section-subtitle {
    font-size: 16px;
  }
}

@media (max-width: 640px) {
  .section-title {
    font-size: 28px;
  }

  .section-subtitle {
    font-size: 14px;
  }
}

/* Smooth scrolling */
html {
  scroll-behavior: smooth;
}

/* Loading and transition effects */
.gaming-website * {
  transition: all 0.3s ease;
}

/* Hover effects */
.gallery-img:hover,
.btn:hover {
  transform: translateY(-2px);
}

/* Focus states for accessibility */
.btn:focus,
.form-input:focus,
.form-textarea:focus {
  outline: 2px solid #e50914;
  outline-offset: 2px;
}

.nav-link:focus {
  outline: 2px solid #cd2504;
  outline-offset: 2px;
}

/* NEW CSS */
.vibe-container {
  position: relative;
}

.zigzag-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: 20px 20px;
  z-index: -1;
}

.content {
  position: relative;
  z-index: 10;
  padding: 16px;
}

.main-title {
  font-size: 2.25rem;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 1.5rem;
}

.photo-grid {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  width: 100%;
  overflow-x: hidden;
}

.auto-scroll {
  display: flex;
  animation: slowScroll 60s linear infinite;
  width: max-content;
}

.photo-card {
  min-width: 200px;
  animation: slideUpDown 2s infinite alternate;
}

.photo-card:nth-child(2n) {
  animation: slideUpDown 2s infinite alternate reverse;
  transform: translateY(20px);
}

@keyframes slideUpDown {
  0% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-20px);
  }

  100% {
    transform: translateY(0);
  }
}

@keyframes slowScroll {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
}

.variant-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  max-width: 1200px;
  /* margin: 0 auto; */
  /* margin-top: 200px; */
  margin-right: 10px;
  max-height: 600px; /* adjust as you want */
  overflow-y: auto;
  padding-right: 15px;
  padding-top: 15px;
}

.variant-card {
  background: #1a1a1a;
  border: 2px solid #e50914;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.variant-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 0 15px rgba(243, 243, 243, 0.912);
}

.variant-card-img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 12px;
}

.variant-card-title {
  font-family: "Barlow", sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 20px;
  cursor: pointer;
  position: relative;
  overflow: visible;
  line-height: 1.2;
}

.truncated-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.full-title {
  display: block;
  white-space: normal;
  word-break: break-word;
  -webkit-line-clamp: unset;
}

.select-btn {
  padding: 8px 16px;
  font-size: 14px;
  font-family: "Barlow", sans-serif;
  width: 100%;
}

.no-game-selected,
.no-games {
  text-align: center;
  color: #bdbdbd;
  font-family: "Barlow", sans-serif;
  font-size: 16px;
  margin-top: 20px;
}

@media (max-width: 1200px) {
  .variant-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .latest-titles {
    padding: 40px 0;
  }

  .variant-grid {
    /* grid-template-columns: 1fr; */
    grid-template-columns: repeat(2, 1fr);
  }

  .variant-card-img {
    height: 120px;
  }

  .variant-card-title {
    font-size: 16px;
    height: 40px;
    max-height: 40px;
    margin-bottom: 20px;
  }
  .truncated-title {
    -webkit-line-clamp: 2;
  }
  .full-title {
    font-size: 14px;
  }
}

.person-selection-container {
  display: flex;
  justify-content: center;
  padding: 45px;
  background: linear-gradient(135deg, #0e0e0e 0%, #1a1a1a 100%);
  border: 1px solid #d3d3d3;
  border-radius: 10px;
}

.pc-selection-container {
  display: flex;
  justify-content: center;
  padding: 45px;
  background: linear-gradient(135deg, #0e0e0e 0%, #1a1a1a 100%);
  border: 1px solid #d3d3d3;
  border-radius: 10px;
}

.pc-grid {
  display: flex;
  justify-content: center; /* ✅ horizontal center */
  align-items: center; /* ✅ vertical center */
  gap: 15px;
}

.person-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 15px;
  justify-items: center;
}

.tv-grid {
  display: flex;
  justify-content: center; /* ✅ horizontal center */
  align-items: center; /* ✅ vertical center */
  gap: 15px;
}

.person-button {
  width: 100px;
  height: 40px;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  background: #000;
  border: 2px solid rgba(229, 9, 20, 0.5);
  cursor: pointer;
}

.person-button:hover,
.person-button.selected {
  background: rgba(229, 9, 20, 0.7) !important;
  border-color: #fff;
  border: 2px solid rgba(229, 9, 20, 0.5) !important;
}

.next-button-container {
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .person-button {
    width: 100%;
    font-size: 14px;
    height: 36px;
  }
}

.next-btn {
  width: 150px;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 700;
  background: rgba(229, 9, 20, 0.9) !important;
  color: #fff;
  border: none !important;
  cursor: pointer;
  transition: all 0.3s ease;
}

.next-btn:disabled {
  width: 150px;
  padding: 12px 30px;
  font-size: 16px;
  font-weight: 700;
  background: rgba(229, 9, 20, 0.9) !important;
  color: #fff;
  border: none !important;
  cursor: pointer;
  transition: all 0.3s ease;
  opacity: 0.7;
}

.calendar-upload-container {
  height: 480px;
  max-height: 480px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
  background: #1a1a1a;
  border: 2px solid #e50914;
  border-radius: 8px;
  max-width: 1200px;
  margin: 0 auto;
}

.calendar-section {
  flex: 0 0 35%;
  max-width: 35%;
}

.upload-section {
  flex: 0 0 65%;
  max-width: 65%;
  padding: 10px;
}

.slot-title {
  font-family: "Barlow", sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  text-align: left;
}

.time-title {
  font-family: "Barlow", sans-serif;
  font-size: 14px;
  color: #d3d3d3;
}

.slot-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: start;
}

.slot-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  background: #1a1a1a;
  color: #fff;
  border: 2px solid #fff;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s ease;
}
.p-button:not(:disabled):hover {
  border: 2px solid #e50914;
  background: #1a1a1a;
}
.slot-btn:hover {
  border: 2px solid #e50914;
}

.slot-btn.selected {
  border-color: #e50914;
  background: rgba(229, 9, 20, 0.7);
}

.slot-btn.selected:hover {
  border-color: #fff;
  background: #e50914;
}

.button-group {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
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

.back-btn {
  background: #4a4a4a;
  color: #fff;
}

.back-btn:hover {
  background: #333;
  transform: translateY(-2px);
}

.next-btn {
  background: #e50914;
  color: #fff;
}

.next-btn:hover {
  background: #b8070f;
  transform: translateY(-2px);
}

.booking-details-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: #0e0e0e;
}

.booking-details-card {
  background: #2a2a2a;
  padding: 20px;
  border-radius: 10px;
  width: 300px;
  color: #fff;
  font-family: "Barlow", sans-serif;
}

.booking-title {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 15px;
  text-align: center;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
}

.detail-row-address {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  gap: 10px;
}

.detail-label-address {
  font-weight: 600;
  color: #ccc;
}

.detail-value-address {
  color: #fff;
}
@media (max-width: 640px) {
  .detail-row-address {
    flex-direction: column; /* stack label and value vertically */
    align-items: flex-start; /* align text to left */
  }

  .detail-label {
    font-weight: bold;
    margin-bottom: 5px; /* spacing between label and value */
  }

  .detail-value {
    line-height: 1.4;
    word-break: break-word; /* prevent overflow for long addresses */
  }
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

.pay-button:hover {
  background: linear-gradient(90deg, #6a006a, #3a0062);
}

.booking-container {
  display: flex;
  gap: 20px;
  font-family: "Barlow", sans-serif;
}

.game-details-card {
  flex: 0 0 70%;
  background: #1a1a1a;
  padding: 20px;
  border-radius: 10px;
  color: #fff;
}

.booking-details-card {
  flex: 0 0 30%;
  background: #1a1a1a;
  padding: 20px;
  border-radius: 10px;
  color: #fff;
}

.card-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 15px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.detail-label {
  font-weight: 600;
  color: #ccc;
}

.detail-value {
  font-weight: 400;
  color: #fff;
}

.pay-button {
  width: 100%;
  padding: 12px;
  background: linear-gradient(90deg, #7928ca, #2afadf);
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

.back-btn {
  background: rgba(229, 9, 20, 0.9) !important;
  color: #fff;
  border: none !important;
  cursor: pointer;
  font-family: "Barlow", sans-serif;
}

.login {
  cursor: pointer;
  text-decoration: underline;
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
@media (max-width: 600px) {
  .person-grid {
    /* grid-template-columns: repeat(2, 1fr);  */
    gap: 10px;
  }
}
@media (max-width: 768px) {
  .calendar-upload-container {
    flex-direction: column; /* stack calendar + slots */
    height: auto;
    max-height: none;
  }

  .calendar-section,
  .upload-section {
    flex: none;
    max-width: 100%;
  }

  .slot-options {
    max-height: 250px; /* prevent huge slot lists */
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media (max-width: 991px) {
  .booking-container {
    flex-direction: column; /* stack vertically */
  }

  .game-details-card,
  .booking-details-card {
    flex: none;
    width: 100%; /* take full width */
  }
}
.mem {
  cursor: pointer;
}
/* Hamburger */
.hamburger {
  display: none;
  font-size: 24px;
  color: #fff;
  cursor: pointer;
}

/* Mobile menu */
.mobile-menu {
  background: 303030;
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

/* Desktop visibility */
.desktop-menu {
  display: flex;
  align-items: center;
  gap: 20px;
}

/* Mobile view */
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
.footer-last {
  display: flex;
  justify-content: center;
}
.ftr_title {
  font-weight: bold;
  margin-left: 5px;
}
.book-btn {
  display: inline-block;
  color: #fff;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  transition: background 0.3s;
}
.contact-section {
  background-color: #14141c;
  padding: 40px 30px 80px;
  display: flex;
  justify-content: center;
  margin: 0 auto;
  max-width: 1000px;
}

.membership-section {
  display: flex;
  flex-direction: column;
  /* background-color: #14141c; */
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

/* Responsive */
@media (max-width: 768px) {
  .contact-container {
    flex-direction: column;
    gap: 40px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .contact-info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
  .contact-info h2 {
    text-align: center;
  }
  .contact-info p {
    text-align: center;
  }
  .submit-sml-btn {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .form-row {
    flex-direction: column;
  }
}

.plans-section {
  flex: 1;
  max-width: 1000px;
  overflow-x: auto; /* :white_check_mark: horizontal scroll */
  overflow-y: hidden; /* hide vertical */
  padding: 20px;
  border-radius: 12px;
}

.plans-grid {
  display: flex;
  flex-wrap: nowrap; /* :white_check_mark: no wrapping, force horizontal row */
  gap: 20px;
  scroll-behavior: smooth;
}

.plan-card {
  flex: 0 0 calc(33.33% - 20px); /* :white_check_mark: 3 per row on desktop */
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

@media (max-width: 991px) {
  .plan-card {
    flex: 0 0 calc(50% - 20px);
    max-width: calc(50% - 20px);
  }

  .buy-btn {
    width: 220px;
    font-size: 15px;
  }
}
/* Mobile (1 per row visible) */
@media (max-width: 640px) {
  .plan-card {
    flex: 0 0 100%;
    max-width: 100%;
  }
  .buy-btn {
    width: 100%;
    padding: 12px 0;
    font-size: 14px;
  }
}

.desc {
  list-style-type: none;
  text-align: left;
  height: 270px; /* ✅ fits ~6 items */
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
  cursor: pointer;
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
.plans-slider-wrapper {
  display: flex;
  align-items: center; /* vertically center arrows */
  justify-content: center;
  gap: 20px; /* space between arrows and plans */
  flex-direction: row;
}
.heading-title {
  min-height: 80px;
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
.slot-btn.disabled {
  background: rgba(229, 9, 20, 0.9);
  color: #fff;
  cursor: not-allowed;
  opacity: 0.6;
}
.slot-btn.disabled :hover {
  background: rgba(229, 9, 20, 0.9);
  color: #fff;
  cursor: not-allowed;
  opacity: 0.6;
  border-color: #fff !important;
}
:deep(.p-datepicker-panel) {
  border: none !important;
}
:deep(
    .p-datepicker-day:not(.p-datepicker-day-selected):not(.p-disabled):hover
  ) {
  background: #e50914 !important;
  color: var(--p-datepicker-date-hover-color);
}

:deep(.p-datepicker .p-datepicker-panel) {
  background: #14141c !important;
  color: white !important;
}

:deep(.p-datepicker-day) {
  color: white !important;
}

:deep(.p-datepicker-header) {
  background: #14141c !important;
  color: white !important;
  border-block-end: none !important;
}
:deep(.p-datepicker-select-month) {
  color: white !important;
}

:deep(.p-datepicker-select-year) {
  color: white !important;
}

:deep(.p-datepicker-today > .p-datepicker-day-selected) {
  background-color: #e50914 !important;
  color: #fff !important;
}
:deep(.p-datepicker-today) {
  background: #14141c !important;
  color: #fff !important;
}
/* .p-datepicker-today > .p-datepicker-day {
     background-color: #e50914 !important;
  color: #fff !important;
} */

:deep(.p-datepicker-day-selected) {
  background-color: #e50914 !important;
  color: #fff !important;
}

:deep(.p-datepicker-weekday) {
  color: white !important;
}

:deep(.p-datepicker-weekheader) {
  display: none !important;
}
:deep(.p-datepicker-weeknumber) {
  display: none !important;
}

/* Selected date (any date) */
:deep(.p-datepicker-day-selected) {
  background-color: #e50914 !important;
  color: #fff !important;
}

/* Today when NOT selected */
:deep(.p-datepicker-today:not(.p-datepicker-day-selected)) {
  background: #14141c !important;
  color: #fff !important;
}

/* Remove background highlight on "today" wrapper if it's not selected */
:deep(.p-datepicker-today) {
  background: none !important; /* reset */
}

/* Make DatePicker prev/next arrows red */
:deep(.p-datepicker .p-datepicker-prev, .p-datepicker .p-datepicker-next) {
  color: #fff !important; /* arrow color */
  border: none !important;
  background: transparent !important;
}

/* Hover effect */
:deep(
    .p-datepicker .p-datepicker-prev:hover,
    .p-datepicker .p-datepicker-next:hover
  ) {
  color: #fff !important;
  background: rgba(229, 9, 20, 0.1) !important;
  border-radius: 50%;
}

/* Make year/month selection buttons red */
:deep(.p-datepicker .p-datepicker-title button) {
  color: #fff !important;
  font-weight: bold;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

/* Hover effect for year/month buttons */
:deep(.p-datepicker .p-datepicker-title button:hover) {
  color: #fff !important;
  background: rgba(229, 9, 20, 0.1) !important;
  border-radius: 6px;
}

/* Month & Year buttons (normal state) */
:deep(.p-datepicker .p-datepicker-month, .p-datepicker .p-datepicker-year) {
  color: #fff !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 6px;
  transition: 0.3s;
}

/* Selected month/year */
:deep(
    .p-datepicker .p-datepicker-month.p-highlight,
    .p-datepicker .p-datepicker-year.p-highlight,
    .p-datepicker .p-datepicker-month.p-datepicker-month-selected,
    .p-datepicker .p-datepicker-year.p-datepicker-year-selected
  ) {
  background: #e50914 !important;
  color: #fff !important;
  border-radius: 6px;
}
/* Transition classes */
.fade-slide-enter-active,
.fade-slide-appear-active {
  transition: all 1.8s cubic-bezier(0.25, 0.8, 0.25, 1); /* slower + smooth ease */
}

.fade-slide-enter-from,
.fade-slide-appear-from {
  opacity: 0;
  transform: translateY(-500px); /* start higher */
}

.fade-slide-enter-to,
.fade-slide-appear-to {
  opacity: 1;
  transform: translateY(0);
}

.animate-hidden {
  opacity: 0;
  transform: translateY(100px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.animate-hidden-left {
  opacity: 0;
  transform: translateX(-100px);
  transition: all 1.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.animate-hidden-right {
  opacity: 0;
  transform: translateX(100px);
  transition: all 0.8s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.animate-visible {
  opacity: 1;
  transform: translateY(0) translateX(0);
}

.animate-hidden > * {
  transition-delay: 0s;
}

.animate-hidden > *:nth-child(1) {
  transition-delay: 0.1s;
}

.animate-hidden > *:nth-child(2) {
  transition-delay: 0.2s;
}

.animate-hidden > *:nth-child(3) {
  transition-delay: 0.3s;
}

.animate-hidden > *:nth-child(4) {
  transition-delay: 0.4s;
}

/* Stagger effect for subtitle + buttons */
/* .hero-subtitle {
  transition-delay: 0.3s;
}

.hero-buttons {
  transition-delay: 0.6s; 
} */
</style>
