<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Manage Membership</h2>
    </div>

    <!-- Search -->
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

    <!-- Membership Table -->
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
        <Column header="Phone Number">
          <template #body="slotProps">
            {{ slotProps.data.phone || "-" }}
          </template>
        </Column>
        <Column header="Email">
          <template #body="slotProps">
            {{ slotProps.data.email || "-" }}
          </template>
        </Column>
        <Column header="Active Plan">
          <template #body="slotProps">
            {{
              slotProps.data.purchasePlan.length > 0
                ? slotProps.data.purchasePlan[0].membership?.name ?? "-"
                : "-"
            }}
          </template>
        </Column>
        <Column header="Plan Valid Till">
          <template #body="slotProps">
            {{
              slotProps.data.purchasePlan.length > 0
                ? getPlanValidTill(slotProps.data.purchasePlan[0].createdAt)
                : "-"
            }}
          </template>
        </Column>
        <Column header="Remaining Hours">
          <template #body="slotProps">
            {{ slotProps.data.remaining_hours ?? 0 }}
          </template>
        </Column>
        <!-- <Column header="Points">
          <template #body="slotProps">
            {{ slotProps.data.points ?? 0 }}
          </template>
        </Column> -->

        <!-- Actions -->
        <Column header="Actions">
          <template #body="slotProps">
            <Button
              icon="pi pi-pen-to-square"
              class="edit-btn"
              @click="editReward(slotProps.data)"
            />
          </template>
        </Column>
      </DataTable>

      <!-- Edit Dialog -->
      <Dialog
        v-model:visible="showEditDialog"
        modal
        :header="`Edit Remaining Hours for ${selectedUser?.firstName || ''} ${
          selectedUser?.lastName || ''
        }`"
        :style="{ width: '95%', maxWidth: '600px' }"
        class="login-dialog"
      >
        <div class="dialog-content-wrapper">
          <div class="dialog-form">
            <!-- Table Header -->
            <div class="category-row category-header">
              <div class="category-label">Category Name</div>
              <div class="category-input">Remaining Hours</div>
            </div>

            <!-- Category Rows -->
            <div class="category-hours-grid">
              <div
                v-for="cat in categories"
                :key="cat._id"
                class="category-row"
              >
                <div class="category-label">{{ cat.name }}</div>
                <div class="category-input">
                  <InputText
                    v-model.number="vmodel.remainingHours[cat._id]"
                    type="number"
                    placeholder="Enter hours"
                    :min="0"
                  />
                  <!-- :disabled="selectedUser?.total_hours === 0" -->
                </div>
              </div>
            </div>

            <Button
              type="submit"
              class="save-category dialog-button"
              @click="saveReward"
            >
              Save
            </Button>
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
      vmodel: { remainingHours: {} },
      selectedUser: null, // store user object
      categories: [],
    };
  },
  created() {
    this.getRewards();
    this.getCategories();
  },
  methods: {
    getPlanValidTill(createdAt) {
      if (!createdAt) return "-";
      const date = new Date(createdAt);
      date.setMonth(date.getMonth() + 1);
      return date.toLocaleDateString("en-GB");
    },
    async getRewards() {
      try {
        const response = await APIService.get("user/get/reward");
        if (Array.isArray(response.data.data)) {
          this.rewardList = response.data.data;
          this.filteredRewards = [...this.rewardList];
        }
      } catch (error) {
        console.error("Error fetching rewards:", error);
      }
    },

    async getCategories() {
      try {
        const response = await APIService.get("category/dropdown");
        this.categories = response.data.data || [];
      } catch (error) {
        console.error("Error fetching categories:", error);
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

    async editReward(user) {
      try {
        const response = await APIService.get(`managemembership/${user._id}`);
        const membership = response.data.data;

        this.selectedUser = user;

        const catRes = await APIService.get("category/dropdown");
        this.categories = catRes.data.data || [];
        this.vmodel.remainingHours = {};
        this.categories.forEach((cat) => {
          this.vmodel.remainingHours[cat._id] = 0;
        });

        if (membership?.manageMembership?.remaining?.length) {
          membership.manageMembership.remaining.forEach((item) => {
            this.vmodel.remainingHours[item.category._id] =
              item.remaining_hours;
          });
        }

        this.showEditDialog = true;
      } catch (error) {
        console.error("Error fetching membership:", error);
      }
    },

    async saveReward() {
      try {
        const remaining = Object.keys(this.vmodel.remainingHours).map(
          (catId) => ({
            category: catId,
            remaining_hours: this.vmodel.remainingHours[catId],
          })
        );

        await APIService.post("managemembership/create", {
          user: this.selectedUser._id,
          remaining,
        });

        this.$toast.add({
          severity: "success",
          summary: "Success",
          detail: "Membership hours updated successfully",
          life: 3000,
        });

        this.showEditDialog = false;
        this.getRewards();
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message || "Failed to update membership",
          life: 3000,
        });
        console.error("Error updating membership:", error);
      }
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
.category-hours-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 10px;
}
.category-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}
.category-label {
  flex: 1;
}
.category-input {
  flex: 1;
}
.category-header {
  font-weight: 600;
  border-bottom: 1px solid #ddd;
  padding-bottom: 8px;
}
.edit-btn {
  background-color: #10c55b !important;
  border: none;
}
</style>
