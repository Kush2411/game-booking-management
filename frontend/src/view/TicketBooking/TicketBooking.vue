<template>
  <div class="main-container">
    <div class="ticket-header">
      <h1>Ticket Booking</h1>
      <p>Manage customer registrations and QR code generation</p>
    </div>

    <Tabs value="0">
      <TabList>
        <Tab value="0">New Booking</Tab>
        <Tab value="1">Manage Tickets</Tab>
        <Tab value="2">Refunds</Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="0">
          <div class="booking-container">
            <div class="customer-form">
              <h2>Customer Registration</h2>
              <div class="form-group">
                <label>Customer Name *</label>
                <InputText
                  v-model="customer.name"
                  placeholder="Enter customer name"
                />
              </div>
              <div class="form-group">
                <label>Mobile Number *</label>
                <InputText
                  v-model="customer.mobile"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div class="form-group">
                <label>Ticket Type *</label>
                <Select
                  v-model="customer.ticketType"
                  :options="ticketTypes"
                  optionLabel="name"
                  placeholder="Select ticket type"
                  class="w-full"
                />
              </div>
              <div class="action-buttons">
                <Button
                  label="Send to WhatsApp"
                  icon="pi pi-whatsapp"
                  class="whatsapp-btn"
                />
                <Button
                  label="Generate QR"
                  icon="pi pi-qrcode"
                  class="qr-btn"
                />
              </div>
            </div>
            <div class="ticket-packages">
              <h2>Ticket Packages</h2>
              <div class="package-cards">
                <div
                  class="package-card"
                  v-for="pkg in packages"
                  :key="pkg.id"
                  :class="{ selected: customer.ticketType?.id === pkg.id }"
                >
                  <div class="package-icon" :class="pkg.color"></div>
                  <div class="package-details">
                    <h3>{{ pkg.name }}</h3>
                    <p>{{ pkg.games }} games included</p>
                  </div>
                  <div class="package-price">
                    <span>₹{{ pkg.price }}</span>
                    <small>per ticket</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="1">
          <div class="tickets-container">
            <div class="tickets-header">
              <div class="search-box">
                <InputText
                  placeholder="Search bookings..."
                  v-model="searchQuery"
                />
              </div>
              <Button icon="pi pi-filter" label="Filter" />
            </div>
            <DataTable :value="activeBookings" class="tickets-table">
              <Column field="customer" header="Customer Name" />
              <Column field="mobile" header="Mobile" />
              <Column field="package" header="Package" />
              <Column field="amount" header="Amount">
                <template #body="{ data }"> ₹{{ data.amount }} </template>
              </Column>
              <Column field="games" header="Games">
                <template #body="{ data }">
                  Games: {{ data.gamesPlayed }}/{{ data.totalGames }}
                </template>
              </Column>
              <Column field="time" header="Time" />
              <Column header="Actions">
                <template #body>
                  <Button
                    icon="pi pi-qrcode"
                    class="p-button-text"
                    tooltip="View QR"
                  />
                  <Button
                    icon="pi pi-refresh"
                    class="p-button-text"
                    tooltip="Refund"
                  />
                </template>
              </Column>
            </DataTable>
          </div>
        </TabPanel>

        <TabPanel value="2">
          <div class="refund-container">
            <div class="refund-form">
              <h2>Partial Game Refund</h2>
              <div class="form-group">
                <label>Select Customer</label>
                <Select
                  v-model="selectedCustomer"
                  :options="customers"
                  optionLabel="name"
                  placeholder="Select customer"
                  class="w-full"
                />
              </div>
              <div class="refund-calculation" v-if="selectedCustomer">
                <div class="calc-item">
                  <span>Total Games:</span>
                  <span>{{ selectedCustomer.totalGames }}</span>
                </div>
                <div class="calc-item">
                  <span>Games Played:</span>
                  <span>{{ selectedCustomer.gamesPlayed }}</span>
                </div>
                <div class="calc-item">
                  <span>Remaining Games:</span>
                  <span>{{
                    selectedCustomer.totalGames - selectedCustomer.gamesPlayed
                  }}</span>
                </div>
                <div class="calc-item">
                  <span>Original Amount:</span>
                  <span>₹{{ selectedCustomer.amount }}</span>
                </div>
                <div class="calc-item highlight">
                  <span>Refund Amount:</span>
                  <span>₹{{ calculateRefund() }}</span>
                </div>
                <Button label="Process Refund" class="refund-btn" />
              </div>
            </div>
          </div>
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>

<script>
export default {
  data() {
    return {
      customer: {
        name: "",
        mobile: "",
        ticketType: null,
      },
      packages: [
        { id: 1, name: "Single Game", games: 1, price: 100, color: "blue" },
        { id: 2, name: "Double Games", games: 2, price: 150, color: "purple" },
        { id: 3, name: "Triple Games", games: 3, price: 200, color: "green" },
      ],
      ticketTypes: [
        { id: 1, name: "Single Game" },
        { id: 2, name: "Double Games" },
        { id: 3, name: "Triple Games" },
      ],
      searchQuery: "",
      activeBookings: [
        {
          customer: "John Smith",
          mobile: "+91 98765 43210",
          package: "Triple Games",
          amount: 200,
          gamesPlayed: 1,
          totalGames: 3,
          time: "2 hours ago",
        },
        {
          customer: "Sarah Johnson",
          mobile: "+91 98765 43211",
          package: "Double Games",
          amount: 150,
          gamesPlayed: 2,
          totalGames: 2,
          time: "4 hours ago",
        },
        {
          customer: "Mike Wilson",
          mobile: "+91 98765 43212",
          package: "Single Game",
          amount: 100,
          gamesPlayed: 0,
          totalGames: 1,
          time: "6 hours ago",
        },
      ],
      selectedCustomer: null,
      customers: [
        {
          name: "John Smith - Triple Games",
          totalGames: 3,
          gamesPlayed: 1,
          amount: 200,
        },
      ],
    };
  },
  methods: {
    calculateRefund() {
      if (!this.selectedCustomer) return 0;
      const remainingGames =
        this.selectedCustomer.totalGames - this.selectedCustomer.gamesPlayed;
      return Math.round(
        (remainingGames / this.selectedCustomer.totalGames) *
          this.selectedCustomer.amount
      );
    },
  },
};
</script>

<style scoped>
:deep(.p-tabpanels) {
  background: #f9f9f9 !important;
  padding: 0;
}
:deep(.p-tablist-tab-list) {
  background: #dbd8d8 !important;
  border-radius: 1.5rem;
  justify-content: space-around;
  height: 2.3rem;
}
:deep(.p-tab) {
  width: 32.5%;
  color: #000000;
  border: none !important;
  display: flex;
  justify-content: center;
  border-radius: 1.5rem;
  align-items: center;
}
:deep(.p-tab-active) {
  height: 1rem;
  padding: 15px;
  align-self: center;
  align-items: center;
  justify-content: center;
  display: flex;
  background-color: #ffffff;
  border-radius: 1.5rem;
  color: #000000;
}

:deep(.p-tab:not(.p-tab-active):not(.p-disabled):hover) {
  color: #000000;
}
.p-tab:not(.p-disabled):focus-visible {
  outline: none;
}
.main-container {
  padding: 1.5rem;
}

.ticket-header {
  margin-bottom: 1.5rem;
}

.ticket-header h1 {
  font-size: 1.75rem;
  font-weight: 800;
  margin: 0;
  color: #000000;
}

.ticket-header p {
  color: #6b7280;
  margin: 0.5rem 0 0 0;
}

.booking-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-top: 1rem;
}

.customer-form {
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.whatsapp-btn {
  background: #25d366;
  border: none;
}

.qr-btn {
  background: #111827;
  border: none;
}

.ticket-packages {
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
}

.package-cards {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.package-card {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.package-card.selected {
  border-color: #3251de;
  background: #eef2ff;
}

.package-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  margin-right: 1rem;
}

.package-icon.blue {
  background: #3251de;
}
.package-icon.purple {
  background: #9d06b9;
}
.package-icon.green {
  background: #34d399;
}

.package-details {
  flex: 1;
}

.package-details h3 {
  margin: 0;
  font-size: 1rem;
}

.package-details p {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.package-price {
  text-align: right;
}

.package-price span {
  display: block;
  font-weight: 700;
  font-size: 1.25rem;
}

.package-price small {
  color: #6b7280;
}

.tickets-container {
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  margin-top: 1rem;
}

.tickets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.search-box {
  width: 20rem;
}

.refund-container {
  background: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  max-width: 30rem;
  margin-top: 1rem;
}

.refund-calculation {
  margin-top: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
}

.calc-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.calc-item:last-child {
  border-bottom: none;
}

.calc-item.highlight {
  color: #3251de;
  font-weight: 700;
}

.refund-btn {
  width: 100%;
  margin-top: 1rem;
  background: #3251de;
  border: none;
}

@media (max-width: 1024px) {
  .booking-container {
    grid-template-columns: 1fr;
  }
}
</style>
