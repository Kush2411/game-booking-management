<template>
  <div class="main-container">
    <div class="game-header mb-2">
      <h2>Game Booking</h2>
      <Button @click="BackToGameList" class="back-booking-btn">Back</Button>
    </div>
    <div class="admin-game-container">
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
            <h3 class="variant-card-title">{{ game.name }}</h3>
            <span class="price-color">
              ₹ {{ isWeekend ? game.weekend_price : game.price }}</span
            >
            <Button
              class="btn btn-primary select-btn"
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
            background: '#fff',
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
          background: '#fff',
          // border: '2px solid #1a1a1a',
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
              :style="{
                background: '#fff',
                // border: '2px solid #1a1a1a',
              }"
            />
          </div>
          <div class="upload-section">
            <div class="flex flex-column mb-3">
              <h3 class="slot-title">Select Slot</h3>
              <span class="time-title">10:00 to 24:00</span>
            </div>
            <div class="slot-options">
              <button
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
              </button>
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
          background: '#fff',
          // border: '2px solid #1a1a1a',
        }"
        @hide="resetSeats"
      >
        <div class="pc-selection-container">
          <div class="pc-grid">
            <!-- <Button
                v-for="n in pcCount"
                :key="n"
                :label="n.toString()"
                :class="['person-button', selectedPc === n ? 'selected' : '']"
                @click="selectedPc = n"
              /> -->
            <!-- <Button
                v-for="pc in pcButtons"
                :key="pc.id"
                :label="pc.id.toString()"
                :class="['person-button', { selected: selectedPc === pc.id }]"
                :disabled="pc.disabled"
                @click="!pc.disabled && (selectedPc = pc.id)"
              /> -->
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
</template>

<script>
import APIService from "@/services/api.service";
import moment from "moment";
export default {
  name: "GodGreekGamingWebsite",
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

      if (categoryName === "PS5") {
        return `₹ ${this.mainPersonPrice} (Main) + ₹ ${
          this.extraPersonPrice
        } (${this.PersonNo - 1} others)`;
      } else {
        return `₹ ${this.computedPricePc} * ${this.PersonNo} person`;
      }
    },

    payableAmountDynamic() {
      const activeCategoryObj = this.categories[this.activeCategory];
      if (!activeCategoryObj) return 0;

      return activeCategoryObj.name === "PS5"
        ? this.payableAmount
        : this.payableAmountPc;
    },
    isWeekend() {
      // console.log("Computing isWeekend for sdate:", this.sdate);
      if (
        !this.sdate ||
        !moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"], true).isValid()
      ) {
        console.log("Invalid or missing date in isWeekend, returning false");
        return false;
      }
      const selectedDate = moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"]);
      const dayOfWeek = selectedDate.format("dddd");
      const isWeekend = selectedDate.day() === 0 || selectedDate.day() === 6;
      console.log(
        "Parsed date:",
        selectedDate.format("YYYY-MM-DD"),
        "Day:",
        dayOfWeek,
        "Is weekend:",
        isWeekend
      );
      return isWeekend;
    },
    extraAmount() {
      // console.log("Computing extraAmount for sdate:", this.sdate, "tvScreenSize:", this.tvScreenSize);
      if (!this.slot.length) {
        // console.log("No slots selected, extraAmount is 0");
        return 0;
      }
      if (
        !this.sdate ||
        !moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"], true).isValid()
      ) {
        // console.log("Invalid or missing date in extraAmount, returning 0");
        return 0;
      }
      const selectedDate = moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"]);
      const dayOfWeek = selectedDate.format("dddd");
      const isWeekend = selectedDate.day() === 0 || selectedDate.day() === 6;
      console.log(
        "Parsed date:",
        selectedDate.format("YYYY-MM-DD"),
        "Day:",
        dayOfWeek,
        "Is weekend:",
        isWeekend
      );
      let extra = 0;
      if (this.tvScreenSize === 43) {
        extra = isWeekend ? 100 : 80;
      } else if (this.tvScreenSize === 55) {
        extra = isWeekend ? 120 : 100;
      } else if (this.tvScreenSize === 65) {
        extra = isWeekend ? 150 : 120;
      }
      // console.log("Extra amount calculated:", extra);
      return extra;
    },
    computedPricePc() {
      console.log("Computing price for selectedGame:", this.selectedGame);
      console.log("Selected date:", this.sdate);
      if (
        !this.sdate ||
        !moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"], true).isValid()
      ) {
        console.log("Invalid or missing date in computedPricePc, returning 0");
        this.$toast.add({
          severity: "error",
          summary: "Invalid Date",
          detail: "Please select a valid date",
          life: 3000,
        });
        return 0;
      }
      const selectedDate = moment(this.sdate, ["DD-MM-YY", "YYYY-MM-DD"]);
      const dayOfWeek = selectedDate.format("dddd");
      const isWeekend = selectedDate.day() === 0 || selectedDate.day() === 6;
      console.log(
        "Parsed date:",
        selectedDate.format("YYYY-MM-DD"),
        "Day:",
        dayOfWeek,
        "Is weekend:",
        isWeekend
      );
      if (!this.selectedGame || !this.selectedGame.price) {
        console.log("No selected game or price missing, returning 0");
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
        : price; // Fallback to price if weekend_price is missing
      // console.log("Price:", price, "Weekend Price:", weekendPrice);
      const selectedPrice = isWeekend ? weekendPrice : price;
      // console.log("Selected price (weekend/weekday):", selectedPrice);
      return selectedPrice;
    },
    payableAmountPc() {
      const baseAmount =
        this.computedPricePc * this.PersonNo * this.slot.length;
      // console.log("Calculating payable amount: Base=", baseAmount, "PersonNo=", this.PersonNo, "Slots=", this.slot.length, "Extra=", this.extraAmount);
      const totalAmount = this.extraAmount
        ? baseAmount + parseFloat(this.extraAmount)
        : baseAmount;
      // console.log("Total payable amount:", totalAmount);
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

        const mainPrice = isWeekend ? priceData.weekend_price : priceData.price;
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
    //   if (activeCategoryObj && activeCategoryObj.name === "PC") {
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
    //   return 8;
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
  mounted() {
    this.getCategory();
    this.getMembership();
  },
  methods: {
    BackToGameList() {
      this.$router.push({ name: "AdminGameBookingList" });
      window.scrollTo(0, 0);
    },
    slotWiseDateSelection() {
      this.formattedDate = moment(this.sdate).format("YYYY-MM-DD");
      console.log("Selected Date:", this.formattedDate);

      const activeCategoryObj = this.categories[this.activeCategory];

      if (!activeCategoryObj) return;

      // 🔹 PC bookings
      if (activeCategoryObj.name === "PC") {
        this.fetchBookedSlotsPC(activeCategoryObj.id);
      }

      if (activeCategoryObj.name === "PS5" && this.tvScreenSize) {
        this.fetchBookedSlotsPS(this.tvScreenSize);
      }
      if (activeCategoryObj.name === "VR Racing") {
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
          `booking/get/category?category=${categoryId}&startdate=${dateToUse}&enddate=${dateToUse}`
        );

        if (res.data.success && res.data.data.length > 0) {
          // merge all slots from all data items
          const allSlots = res.data.data.flatMap((bookingData) =>
            bookingData.slots.map((slot) => ({
              start: slot.starttime,
              end: slot.endtime,
              date: bookingData.date,
            }))
          );

          // normalize + dedupe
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
          this.pcCountData = res.data.pcCount || {};
          this.priceMap = res.data.priceMap || {}; // Store priceMap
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

          // normalize + dedupe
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
          // Merge slots from all data items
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
      // this.showBookingDetails = true;
      this.sdate = moment(this.sdate).format("YYYY-MM-DD");
      this.showBookingDetails = true;

      // const activeCategoryObj = this.categories[this.activeCategory];

      // if (!activeCategoryObj) return;
      // if (activeCategoryObj.name === "PS5" && this.tvScreenSize) {
      //   this.showPcScreen = true;
      // } else {
      //   this.showBookingDetails = true;
      // }
      // this.fetchBookedSlotsPS(this.tvScreenSize);
    },
    // toggleSlot(startTime, endTime) {
    //   const slotOrder = [
    //     ["09:00 AM", "10:00 AM"],
    //     ["10:00 AM", "11:00 AM"],
    //     ["11:00 AM", "12:00 PM"],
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
    //     ["12:00 AM", "01:00 AM"], // optional
    //   ];

    //   const slotIndex = this.slot.findIndex(
    //     (s) => s.starttime === startTime && s.endtime === endTime
    //   );

    //   if (slotIndex > -1) {
    //     // remove if already selected
    //     this.slot.splice(slotIndex, 1);
    //   } else {
    //     // ✅ Check sequence rule before adding
    //     const newSlotIndex = slotOrder.findIndex(
    //       (s) => s[0] === startTime && s[1] === endTime
    //     );

    //     if (this.slot.length > 0) {
    //       // find min and max selected slot index
    //       const selectedIndexes = this.slot.map((s) =>
    //         slotOrder.findIndex(
    //           (sl) => sl[0] === s.starttime && sl[1] === s.endtime
    //         )
    //       );
    //       const minIndex = Math.min(...selectedIndexes);
    //       const maxIndex = Math.max(...selectedIndexes);

    //       // allowed only if new slot is exactly before minIndex or after maxIndex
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

    //     // add slot if valid
    //     this.slot.push({ starttime: startTime, endtime: endTime });
    //   }

    //   // Update starttime and endtime
    //   if (this.slot.length > 0) {
    //     this.starttime = this.slot[0].starttime;
    //     this.endtime = this.slot[this.slot.length - 1].endtime;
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

      const bookingPayload = {
        name: this.$store.state.userInfo.firstname,
        phone: this.$store.state.userInfo.phone,
        startdate: moment(this.sdate).format("YYYY-MM-DD"),
        person: String(this.PersonNo),
        slots: this.slot,
        game: this.selectedGame?._id,
        price: price,
        isadmin: true,
      };
      if (this.tvScreenSize) {
        bookingPayload.screensize = this.tvScreenSize;
      }
      if (this.selectedPc) {
        bookingPayload.selected_pc = this.selectedPc;
      }
      console.log("Booking Payload:", bookingPayload);

      try {
        const response = await APIService.post(
          "booking/create",
          bookingPayload
        );

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data.message || "Booking created successfully!",
            life: 3000,
          });

          // if (response.data.data?.whatsappLink) {
          //   window.open(response.data.data.whatsappLink, "_blank");
          // }
          this.resetBookingData();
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

    // async submitBookingphonpay() {
    //   try {
    //     const uid = this.$store.state.userInfo.id;

    //     // Step 1: Create PhonePe payment order
    //     const paymentPayload = {
    //       gameid: this.selectedGame?._id,
    //       userid: uid,
    //       slot: String(this.slot.length),
    //       person: String(this.PersonNo),
    //       provider: "phonepe",
    //     };

    //     const paymentRes = await APIService.post(
    //       "game/create-payment",
    //       paymentPayload
    //     );

    //     if (!paymentRes.data.success) {
    //       this.$toast.add({
    //         severity: "error",
    //         summary: "Payment Error",
    //         detail: "Failed to initiate PhonePe payment.",
    //         life: 3000,
    //       });
    //       return;
    //     }

    //     const orderId = paymentRes.data.orderId;
    //     const paymentUrl = paymentRes.data.url;

    //     // Step 2: Redirect to PhonePe
    //     window.open(paymentUrl, "_blank");
    //     this.$toast.add({
    //       severity: "info",
    //       summary: "Redirecting",
    //       detail: "You are being redirected to PhonePe for payment",
    //       life: 3000,
    //     });

    //     // Step 3: Poll payment status
    //     const pollInterval = setInterval(async () => {
    //       try {
    //         const verifyRes = await APIService.post("game/verify-payment", {
    //           transactionId: orderId,
    //           provider: "phonepe",
    //         });

    //         if (verifyRes.data.success) {
    //           clearInterval(pollInterval);

    //           // Step 4: Create booking if payment verified
    //           const bookingPayload = {
    //             name: this.$store.state.userInfo.firstname,
    //             phone: this.$store.state.userInfo.phone,
    //             startdate: moment(this.sdate).format("YYYY-MM-DD"),
    //             person: String(this.PersonNo),
    //             slots: this.slot,
    //             game: this.selectedGame?._id,
    //             price:
    //               this.selectedGame.price * this.PersonNo * this.slot.length,
    //           };
    //           if (this.tvScreenSize) {
    //             bookingPayload.screensize = this.tvScreenSize;
    //           }

    //           console.log(bookingPayload);

    //           const bookingRes = await APIService.post(
    //             "booking/create",
    //             bookingPayload
    //           );

    //           if (bookingRes.data.success) {
    //             this.$toast.add({
    //               severity: "success",
    //               summary: "Booking Successful",
    //               detail: "Your booking is confirmed",
    //               life: 3000,
    //             });
    //           } else {
    //             this.$toast.add({
    //               severity: "error",
    //               summary: "Booking Failed",
    //               detail:
    //                 "Payment successful but booking failed. Contact support.",
    //               life: 3000,
    //             });
    //           }
    //         } else if (verifyRes.data.phonepeCode !== "PAYMENT_PENDING") {
    //           clearInterval(pollInterval);
    //           this.$toast.add({
    //             severity: "error",
    //             summary: "Payment Failed",
    //             detail: verifyRes.data.message,
    //             life: 3000,
    //           });
    //         }
    //         // else PAYMENT_PENDING → keep polling
    //       } catch (err) {
    //         clearInterval(pollInterval);
    //         console.error("Polling error:", err);
    //         this.$toast.add({
    //           severity: "error",
    //           summary: "Error",
    //           detail: "Error checking payment status",
    //           life: 3000,
    //         });
    //       }
    //     }, 5000); // poll every 5 seconds
    //   } catch (error) {
    //     console.error("PhonePe Booking Error:", error);
    //     this.$toast.add({
    //       severity: "error",
    //       summary: "Error",
    //       detail: "Oops! Something went wrong during PhonePe booking.",
    //       life: 3000,
    //     });
    //   }
    // },
    // async submitBookingphonpay() {
    //   try {
    //     const uid = this.$store.state.userInfo.id;

    //     // Step 1: Create PhonePe payment order
    //     const paymentPayload = {
    //       gameid: this.selectedGame?._id,
    //       userid: uid,
    //       slot: String(this.slot.length),
    //       person: String(this.PersonNo),
    //       provider: "phonepe",
    //     };

    //     const paymentRes = await APIService.post(
    //       "game/create-payment",
    //       paymentPayload
    //     );

    //     if (!paymentRes.data.success) {
    //       this.$toast.add({
    //         severity: "error",
    //         summary: "Payment Error",
    //         detail: "Failed to initiate PhonePe payment.",
    //       });
    //       return;
    //     }

    //     const orderId = paymentRes.data.orderId;
    //     const paymentUrl = paymentRes.data.url;

    //     // Step 2: Redirect to PhonePe
    //     window.open(paymentUrl, "_blank");
    //     this.$toast.add({
    //       severity: "info",
    //       summary: "Redirecting",
    //       detail: "You are being redirected to PhonePe for payment",
    //     });

    //     // Step 3: Verify payment ONCE (no polling)
    //     const verifyRes = await APIService.post("game/verify-payment", {
    //       transactionId: orderId,
    //       provider: "phonepe",
    //     });

    //     if (verifyRes.data.success) {
    //       // Step 4: Create booking if payment verified
    //       const bookingPayload = {
    //         name: this.$store.state.userInfo.firstname,
    //         phone: this.$store.state.userInfo.phone,
    //         startdate: moment(this.sdate).format("YYYY-MM-DD"),
    //         person: String(this.PersonNo),
    //         slots: this.slot,
    //         game: this.selectedGame?._id,
    //         price: this.selectedGame.price * this.PersonNo * this.slot.length,
    //       };
    //       if (this.tvScreenSize) {
    //         bookingPayload.screensize = this.tvScreenSize;
    //       }

    //       const bookingRes = await APIService.post(
    //         "booking/create",
    //         bookingPayload
    //       );

    //       if (bookingRes.data.success) {
    //         this.$toast.add({
    //           severity: "success",
    //           summary: "Booking Successful",
    //           detail: "Your booking is confirmed",
    //         });
    //       } else {
    //         this.$toast.add({
    //           severity: "error",
    //           summary: "Booking Failed",
    //           detail: "Payment successful but booking failed. Contact support.",
    //         });
    //       }
    //     } else {
    //       this.$toast.add({
    //         severity: "error",
    //         summary: "Payment Failed",
    //         detail: verifyRes.data.message,
    //       });
    //     }
    //   } catch (error) {
    //     console.error("PhonePe Booking Error:", error);
    //     this.$toast.add({
    //       severity: "error",
    //       summary: "Error",
    //       detail: "Oops! Something went wrong during PhonePe booking.",
    //     });
    //   }
    // },
    async submitBookingphonpay() {
      try {
        const uid = this.$store.state.userInfo.id;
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

          const mainPrice = isWeekend
            ? priceData.weekend_price
            : priceData.price;
          const extraPrice = isWeekend
            ? priceData.extra_weekend_price
            : priceData.extra_weekday_price;

          price =
            (mainPrice + (this.PersonNo - 1) * extraPrice) * this.slot.length;
        }

        const paymentPayload = {
          gameid: this.selectedGame?._id,
          userid: uid,
          slot: String(this.slot.length),
          person: String(this.PersonNo),
          provider: "phonepe",
        };

        const paymentRes = await APIService.post(
          "game/create-payment",
          paymentPayload
        );

        if (!paymentRes.data.success) {
          this.$toast.add({
            severity: "error",
            summary: "Payment Error",
            detail: "Failed to initiate PhonePe payment.",
          });
          return;
        }

        const orderId = paymentRes.data.orderId;
        const paymentUrl = paymentRes.data.url;

        // Step 2: Redirect to PhonePe
        window.open(paymentUrl, "_blank");
        // this.$toast.add({
        //   severity: "info",
        //   summary: "Redirecting",
        //   detail: "You are being redirected to PhonePe for payment",
        // });

        // Step 3: Poll payment status until success/failure
        const pollInterval = setInterval(async () => {
          try {
            const verifyRes = await APIService.post("game/verify-payment", {
              transactionId: orderId,
              provider: "phonepe",
            });

            // ✅ Payment successful
            if (verifyRes.data.success) {
              clearInterval(pollInterval);

              // Step 4: Create booking if payment verified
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
              const bookingRes = await APIService.post(
                "booking/create",
                bookingPayload
              );

              if (bookingRes.data.success) {
                this.$toast.add({
                  severity: "success",
                  summary: "Booking Successful",
                  detail: "Your booking is confirmed",
                });
                this.showBookingDetails = false;
                this.resetBookingData();
              } else {
                this.$toast.add({
                  severity: "error",
                  summary: "Booking Failed",
                  detail:
                    "Payment successful but booking failed. Contact support.",
                });
              }
            } else if (verifyRes.data.phonepeCode !== "PAYMENT_PENDING") {
              clearInterval(pollInterval);
              this.$toast.add({
                severity: "error",
                summary: "Payment Failed",
                detail: verifyRes.data.message,
              });
            }
            // else PAYMENT_PENDING → keep polling
          } catch (err) {
            clearInterval(pollInterval);
            console.error("Polling error:", err);
            this.$toast.add({
              severity: "error",
              summary: "Error",
              detail: "Error checking payment status",
            });
          }
        }, 5000); // poll every 5 seconds
      } catch (error) {
        console.error("PhonePe Booking Error:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Oops! Something went wrong during PhonePe booking.",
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

      const options = {
        key: "rzp_test_R9S9MW1Uweiphq", // from Razorpay Dashboard
        amount: price * 100,
        currency: order.currency || "INR",
        name: "Game Booking",
        description: "Payment for game booking",
        order_id: order.id,
        handler: async (response) => {
          console.log("Payment Success (before verification):", response);

          try {
            // Step 3: Verify payment with backend
            const verifyRes = await APIService.post("game/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            // console.log("Verify Response:", verifyRes.data);

            if (verifyRes.data.success) {
              // Step 4: Only if verification success → create booking
              const bookingPayload = {
                // phone: this.$store.state.userInfo.phone,
                // startdate: moment(this.sdate).format("YYYY-MM-DD"),
                // person: this.PersonNo,
                // selected_seat: this.selectedSeats.map((seat) => ({
                //   seat_no: seat.toString(),
                // })),
                // slot: this.slot,
                // game: this.selectedGame?._id,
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
              this.resetBookingData();
              return bookingRes;
            } else {
              this.$toast.add({
                severity: "error",
                summary: "Error",
                detail: "Payment verification failed! Booking not created.",
                life: 3000,
              });
            }
          } catch (err) {
            console.error("Verification/Booking Error:", err);
            this.$toast.add({
              severity: "error",
              summary: "Error",
              detail: "Oops! Something went wrong. Please try again.",
              life: 3000,
            });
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
  },
};
</script>
<style scoped>
.price-color {
  /* color: #fff; */
  color: #6b7280;
}
.back-booking-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #000000 !important;
  border: none !important;
  height: 40px;
}
.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 50px;
}
.admin-game-container {
  margin-right: 1.5rem;
}
/* Form Styles */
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

@media (max-width: 600px) {
  .form-row {
    flex-direction: column;
    gap: 0.5rem;
  }
  .form-field {
    width: 100%;
  }
}

/* Category Slider */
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
  color: #6b7280 !important;
  border: 2px solid #e50914 !important;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 30px;
  font-family: "Barlow", sans-serif;
}

.category-btn.active,
.category-btn:hover {
  background: #e50914 !important;
  color: #fff !important;
}

.arrow {
  background: #e50914 !important;
  color: #fff !important;
  font-size: 24px;
  padding: 10px 15px;
  cursor: pointer;
  transition: background 0.3s;
  border: none !important;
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

@media (max-width: 640px) {
  .arrow {
    padding: 10px;
    font-size: 20px;
  }
}

/* Games Showcase */
.games-showcase {
  position: relative;
  display: flex;
  justify-content: start;
  align-items: center;
  margin-top: 30px;
  min-height: 300px;
}

/* .variant-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  max-width: 1200px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 15px;
  padding-top: 15px;
} */
.variant-grid {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 20px;
  max-width: 1600px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 15px;
  padding-top: 15px;
}

.variant-card {
  width: 250px;
  background: #fff;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.variant-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 0 15px rgba(229, 9, 20, 0.5);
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
  font-weight: 600;
  /* color: #fff; */
  color: #6b7280;
  margin-bottom: 12px;
}

.btn {
  padding: 8px 16px;
  font-size: 14px;
  font-family: "Barlow", sans-serif;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  text-decoration: none;
  display: inline-block;
}

.btn-primary,
.select-btn,
.next-btn,
.pay-button,
.buy-btn,
.back-btn {
  background: #e50914 !important;
  color: #fff !important;
  border: none !important;
  padding: 10px 20px;
  border-radius: 5px;
  font-weight: 700;
}

.btn-primary:hover,
.select-btn:hover,
.next-btn:hover,
.pay-button:hover,
.buy-btn:hover,
.back-btn:hover {
  background: #b8070f !important;
  transform: translateY(-2px);
}

.select-btn {
  width: 100%;
}

@media (max-width: 1200px) {
  .variant-grid {
    justify-content: center;
    align-items: center;
  }
}

@media (max-width: 640px) {
  /* .variant-grid {
    grid-template-columns: repeat(2, 1fr);
  } */
  .variant-card-img {
    height: 120px;
  }
  .variant-card-title {
    font-size: 16px;
  }
}

/* Person and PC Selection */
.person-selection-container,
.pc-selection-container {
  display: flex;
  justify-content: center;
  padding: 45px;
  /* background: linear-gradient(135deg, #0e0e0e 0%, #1a1a1a 100%); */
  background: #fff;
  border: 1px solid #d3d3d3;
  border-radius: 10px;
}

.person-grid,
.pc-grid,
.tv-grid {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
}

.person-grid {
  grid-template-columns: repeat(5, 1fr);
}

.person-button {
  width: 100px;
  height: 40px;
  font-size: 18px;
  font-weight: 700;
  /* color: #fff; */
  color: #6b7280;
  background: #fff;
  border: 2px solid #e50914;
  cursor: pointer;
}

.person-button:hover,
.person-button.selected {
  color: #fff;
  background: #e50914 !important;
  border-color: #fff;
}

.next-button-container {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
}

.next-btn {
  width: 150px;
}

@media (max-width: 600px) {
  .person-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
}

/* Calendar and Slot Selection */
.calendar-upload-container {
  height: 480px;
  max-height: 480px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
  background: #fff;
  /* border: 2px solid #e50914; */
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
  color: #6b7280;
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
  font-weight: 600;
  /* background: #1a1a1a; */
  background: #fff;
  /* color: #fff; */
  color: #6b7280;
  border: 2px solid #6b7280;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.slot-btn:hover {
  border: 2px solid #e50914;
}

.slot-btn.selected {
  border-color: #e50914;
  background: #e50914;
  color: #fff;
}

.slot-btn.selected:hover {
  border-color: #fff;
  background: #e50914;
}

.slot-btn.disabled {
  background: #e50914;
  color: #fff;
  cursor: not-allowed;
  opacity: 0.6;
}

.slot-btn.disabled:hover {
  border-color: #fff !important;
}

.button-group {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .calendar-upload-container {
    flex-direction: column;
    height: auto;
    max-height: none;
  }
  .calendar-section,
  .upload-section {
    flex: none;
    max-width: 100%;
  }
  .slot-options {
    max-height: 250px;
    overflow-y: auto;
    padding-right: 10px;
  }
}

/* Booking Details */
.booking-container {
  display: flex;
  gap: 20px;
  font-family: "Barlow", sans-serif;
}

.game-details-card {
  flex: 0 0 70%;
  /* background: #1a1a1a; */
  background: #fff;
  padding: 20px;
  border-radius: 10px;
  /* color: #fff; */
  color: #6b7280;
}

.booking-details-card {
  flex: 0 0 30%;
  /* background: #1a1a1a; */
  background: #fff;
  padding: 20px;
  border-radius: 10px;
  /* color: #fff; */
  color: #6b7280;
}

.card-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 15px;
}

.detail-row,
.detail-row-address {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  gap: 10px;
}

.detail-label,
.detail-label-address {
  color: #6b7280;
  font-weight: 600;
}

.detail-value,
.detail-value-address {
  /* color: #fff; */
  /* color:#6b7280; */
  color: #6b7280;
  font-weight: 500;
}

@media (max-width: 991px) {
  .booking-container {
    flex-direction: column;
  }
  .game-details-card,
  .booking-details-card {
    flex: none;
    width: 100%;
  }
}

@media (max-width: 640px) {
  .detail-row-address {
    flex-direction: column;
    align-items: flex-start;
  }
  .detail-label {
    font-weight: bold;
    margin-bottom: 5px;
  }
  .detail-value {
    line-height: 1.4;
    word-break: break-word;
  }
}

/* QR Code Dialog */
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
  color: #6b7280;
}

/* Membership Buy Button */
.buy-btn {
  width: 230px;
  padding: 12px 30px;
  font-size: 16px;
}

@media (max-width: 640px) {
  .buy-btn {
    width: 100%;
    padding: 12px 0;
  }
}

@media (max-width: 768px) {
  /* .pc-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr); 
    gap: 12px;
  } */

  .person-button {
    width: 100%;
    font-size: 14px;
    height: 36px;
  }

  .next-button-container {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  /* .pc-grid {
    grid-template-columns: repeat(1, 1fr);
  } */
  .pc-selection-container {
    display: flex;
    flex-direction: row;
    gap: 15px;
  }
}
:deep(.p-datepicker-panel) {
  border: none !important;
}
:deep(
    .p-datepicker-day:not(.p-datepicker-day-selected):not(.p-disabled):hover
  ) {
  background: #e50914 !important;
  color: #fff !important;
}

:deep(.p-datepicker .p-datepicker-panel) {
  background: #fff !important;
  color: #6b7280 !important;
}

:deep(.p-datepicker-day) {
  color: #6b7280 !important;
}

:deep(.p-datepicker-header) {
  background: #fff !important;
  color: #6b7280 !important;
  border-block-end: none !important;
}
:deep(.p-datepicker-select-month) {
  color: #6b7280 !important;
}

:deep(.p-datepicker-select-year) {
  color: #6b7280 !important;
}

:deep(.p-datepicker-today > .p-datepicker-day-selected) {
  background-color: #e50914 !important;
  color: #fff !important;
}
:deep(.p-datepicker-today) {
  background: #fff !important;
  color: #6b7280 !important;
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
  color: #6b7280 !important;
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
  background: #fff !important;
  color: #fff !important;
}

/* Remove background highlight on "today" wrapper if it's not selected */
:deep(.p-datepicker-today) {
  background: none !important; /* reset */
}

/* Make DatePicker prev/next arrows red */
:deep(.p-datepicker .p-datepicker-prev, .p-datepicker .p-datepicker-next) {
  color: #6b7280 !important; /* arrow color */
  border: none !important;
  background: transparent !important;
}

/* Hover effect */
:deep(
    .p-datepicker .p-datepicker-prev:hover,
    .p-datepicker .p-datepicker-next:hover
  ) {
  color: #6b7280 !important;
  background: rgba(229, 9, 20, 0.1) !important;
  border-radius: 50%;
}

/* Make year/month selection buttons red */
:deep(.p-datepicker .p-datepicker-title button) {
  color: #6b7280 !important;
  font-weight: bold;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

/* Hover effect for year/month buttons */
:deep(.p-datepicker .p-datepicker-title button:hover) {
  color: #6b7280 !important;
  background: rgba(229, 9, 20, 0.1) !important;
  border-radius: 6px;
}

/* Month & Year buttons (normal state) */
:deep(.p-datepicker .p-datepicker-month, .p-datepicker .p-datepicker-year) {
  color: #6b7280 !important;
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
  color: #6b7280 !important;
  border-radius: 6px;
}
.p-button:not(:disabled):hover {
  border: none;
}
</style>
