<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Reward List</h2>
    </div>

    <div class="status-bar">
      <div class="my-2">
        <InputGroup class="search-group">
          <InputGroupAddon>
            <Button
              icon="pi pi-search"
              severity="secondary"
              variant="text"
              class="search-btn"
            />
          </InputGroupAddon>
          <InputText
            v-model="searchQuery"
            @input="filterRewards"
            placeholder="Search"
          />
        </InputGroup>
      </div>
    </div>

    <div class="table-container">
      <DataTable
        :value="filteredRewards"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column header="User Name">
          <template #body="slotProps">
            {{ slotProps.data.firstName || "-" }}
            {{ slotProps.data.lastName || "" }}
          </template>
        </Column>
        <Column header="Email">
          <template #body="slotProps">
            {{ slotProps.data.email || "-" }}
          </template>
        </Column>
        <Column header="Total Hours">
          <template #body="slotProps">
            {{ slotProps.data.total_hours ?? 0 }}
          </template>
        </Column>
        <Column header="Points">
          <template #body="slotProps">
            {{ slotProps.data.points ?? 0 }}
          </template>
        </Column>

        <!-- Actions column -->
        <Column header="Actions">
          <template #body="slotProps">
            <Button
              icon="pi pi-pen-to-square"
              class="edit-btn mr-2"
              @click="editReward(slotProps.data._id)"
            />
            <Button
              icon="pi pi-eye"
              class="view-btn"
              severity="info"
              @click="viewReward(slotProps.data._id)"
            />
          </template>
        </Column>
      </DataTable>

      <!-- Edit Dialog -->
      <Dialog
        v-model:visible="showEditDialog"
        modal
        :header="dialogHeader"
        :style="{ width: '90%', maxWidth: '425px' }"
        class="login-dialog"
      >
        <div class="dialog-content-wrapper">
          <div class="dialog-form">
            <div class="field-wrapper enter-category">
              <div>
                <label class="form-label">Reward Points</label>
              </div>
              <div class="card">
                <InputRequiredText
                  placeholder="Reward Points"
                  v-model="vmodel.points"
                />
              </div>
            </div>

            <!-- New Comment Field -->
            <div class="field-wrapper enter-category">
              <div>
                <label class="form-label">Comment</label>
              </div>
              <div class="card">
                <InputRequiredText
                  placeholder="Enter comment"
                  v-model="vmodel.comments"
                />
              </div>
            </div>

            <Button
              type="submit"
              class="save-category dialog-button"
              @click="saveReward"
            >
              {{ dialogSubmit }}
            </Button>
          </div>
        </div>
      </Dialog>

      <!-- View Dialog -->
      <Dialog
        v-model:visible="showViewDialog"
        modal
        header="Reward Details"
        :style="{ width: '95%', maxWidth: '800px' }"
        class="login-dialog"
      >
        <div class="dialog-content-wrapper">
          <div v-if="rewardDetails">
            <div class="details-container">
              <!-- Left side -->
              <div class="left-details">
                <p>
                  <strong>User:</strong> {{ rewardDetails.firstName }}
                  {{ rewardDetails.lastName || "" }}
                </p>
                <p><strong>Email:</strong> {{ rewardDetails.email || "-" }}</p>
                <p>
                  <strong>Total Hours:</strong>
                  {{ rewardDetails.total_hours ?? 0 }}
                </p>
              </div>

              <!-- Right side -->
              <div class="right-details">
                <p>
                  <strong>Reward Points:</strong>
                  {{ rewardDetails.points ?? 0 }}
                </p>
                <p>
                  <strong>Comments:</strong> {{ rewardDetails.comments ?? "-" }}
                </p>
              </div>
            </div>

            <h3 class="mt-3">Confirmed Bookings</h3>

            <DataTable
              :value="rewardDetails.confirmedBookings"
              size="small"
              class="data-table"
            >
              <Column header="Date">
                <template #body="slotProps">
                  {{ slotProps.data.startdate || "-" }}
                </template>
              </Column>
              <Column header="Game">
                <template #body="slotProps">
                  {{ slotProps.data.slots?.game?.name || "-" }}
                </template>
              </Column>
              <Column header="Category">
                <template #body="slotProps">
                  {{ slotProps.data.slots?.game?.category?.name || "-" }}
                </template>
              </Column>
              <Column header="Players">
                <template #body="slotProps">
                  {{ slotProps.data.person || "-" }}
                </template>
              </Column>
              <Column header="Slot">
                <template #body="slotProps">
                  {{ slotProps.data.slots?.starttime }} -
                  {{ slotProps.data.slots?.endtime }}
                </template>
              </Column>
              <Column header="Status">
                <template #body="slotProps">
                  {{ slotProps.data.status || "-" }}
                </template>
              </Column>
            </DataTable>
          </div>
          <div v-else>
            <p>Loading...</p>
          </div>
        </div>
      </Dialog>
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      rewardList: [],
      filteredRewards: [],
      searchQuery: "",
      showEditDialog: false,
      showViewDialog: false,
      dialogHeader: "Edit Points",
      dialogSubmit: "Save",
      vmodel: {
        points: "",
        comments: "",
      },
      selectedUserId: null,
      rewardDetails: null,
    };
  },
  created() {
    this.getRewards();
  },
  methods: {
    async getRewards() {
      try {
        const response = await APIService.get("user/get/reward");
        if (Array.isArray(response.data.data)) {
          this.rewardList = response.data.data;
          this.filteredRewards = [...this.rewardList];
        }
      } catch (error) {
        console.error(error);
      }
    },

    filterRewards() {
      const query = this.searchQuery.toLowerCase().trim();
      this.filteredRewards = query
        ? this.rewardList.filter((user) =>
            (user.firstName || "").toLowerCase().includes(query)
          )
        : [...this.rewardList];
    },

    // Open edit dialog
    async editReward(userId) {
      try {
        const response = await APIService.get(`user/get/${userId}`);
        const user = response.data.data;
        this.selectedUserId = user._id;
        this.vmodel.points = user.points || "0";
        this.vmodel.comments = user.comments || "";
        this.showEditDialog = true;
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    },

    // Save updated points & comment
    async saveReward() {
      try {
        await APIService.put(`user/${this.selectedUserId}`, {
          points: this.vmodel.points,
          comments: this.vmodel.comments,
        });
        this.$toast.add({
          severity: "success",
          summary: "Success",
          detail: "Reward updated successfully",
          life: 3000,
        });
        this.showEditDialog = false;
        this.getRewards();
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: error.response?.data?.message || "Failed to update reward",
          life: 3000,
        });
        console.error("Error updating reward:", error);
      }
    },

    // Open view dialog
    viewReward(userId) {
      this.showViewDialog = true;
      this.rewardDetails =
        this.rewardList.find((user) => user._id === userId) || null;
    },
  },
};
</script>

<style scoped>
.search-btn {
  border: none;
}
.status-bar {
  display: flex;
  background-color: #f9f9f9;
  justify-content: space-between;
  gap: 20px;
}
.save-category {
  background-color: #e50914 !important;
  border: none !important;
}
.dialog-button {
  width: 50%;
  margin-top: 16px;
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
