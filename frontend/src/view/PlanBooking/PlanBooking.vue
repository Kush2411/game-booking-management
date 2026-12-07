<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Plan Purchased</h2>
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
            @input="filterPlans"
            placeholder="Search"
          />
        </InputGroup>
      </div>
      <div v-if="showUndoButton" class="undo-container my-2">
        <Button
          :label="undoAction === 'reject' ? 'Undo Reject' : 'Undo Approve'"
          class="undo-btn"
          @click="undoAction === 'reject' ? undoReject(rejectedPlanId) : undoApprove(approvedPlanId)"
        />
      </div>
    </div>

    <div class="table-container">
      <DataTable
        :value="filteredPlans"
        size="large"
        class="data-table"
        paginator
        :rows="10"
      >
        <Column field="planid" header="Membership Id"></Column>

        <Column header="User Name">
          <template #body="slotProps">
            {{ slotProps.data.user?.firstName }}
            {{ slotProps.data.user?.lastName }}
          </template>
        </Column>

        <Column header="Phone">
          <template #body="slotProps">
            {{ slotProps.data.user?.phone ?? "-" }}
          </template>
        </Column>

        <Column header="Date">
          <template #body="slotProps">
            {{ new Date(slotProps.data.createdAt).toLocaleDateString("en-GB") }}
          </template>
        </Column>

        <Column header="Name">
          <template #body="slotProps">
            {{
              slotProps.data.membership?.title ??
              slotProps.data.membershipTitle ??
              "-"
            }}
          </template>
        </Column>

        <Column field="status" header="Status"></Column>

        <Column header="Actions">
          <template #body="slotProps">
            <div style="display: flex; gap: 10px">
              <Button
                label="Approve"
                class="approve-btn"
                @click="approvePlan(slotProps.data)"
              />
              <Button
                label="Reject"
                class="reject-btn"
                @click="rejectPlan(slotProps.data)"
              />
            </div>
          </template>
        </Column>

        <template #empty>
          <div style="text-align: center; padding: 1rem; color: #666">
            No data found
          </div>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";

export default {
  data() {
    return {
      planList: [],
      filteredPlans: [],
      searchQuery: "",
      rejectedPlans: new Map(), // Store rejected plans for undo
      approvedPlans: new Map(), // Store approved plans for undo
      undoTimeouts: new Map(), // Store timeout references
      showUndoButton: false, // Control visibility of undo button
      rejectedPlanId: null, // Track the currently rejected plan
      approvedPlanId: null, // Track the currently approved plan
      undoAction: null, // Track whether undo is for 'reject' or 'approve'
    };
  },
  created() {
    this.getPlans();
  },
  methods: {
    editPlan(plan) {
      this.$router.push({
        name: "PlanEdit",
        params: { id: plan._id },
      });
      window.scrollTo(0, 0);
    },
    async deletePlan(plan) {
      try {
        const response = await APIService.delete(`plan/${plan._id}`);
        if (response.data.success) {
          this.getPlans();
          this.$toast.add({
            severity: "success",
            summary: "Deleted",
            detail: "Plan deleted successfully",
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error deleting plan:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while deleting the plan. Please try again.",
          life: 3000,
        });
      }
    },
    async getPlans() {
      try {
        const response = await APIService.get(
          "purchaseplan/get?status=inprocess"
        );
        if (Array.isArray(response.data.data)) {
          this.planList = response.data.data;
          this.filteredPlans = [...this.planList];
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to fetch plans",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error fetching plans:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching plans",
          life: 3000,
        });
      }
    },
    filterPlans() {
      const query = this.searchQuery.toLowerCase().trim();
      if (!query) {
        this.filteredPlans = [...this.planList];
        return;
      }

      this.filteredPlans = this.planList.filter(
        (plan) =>
          (plan.user?.firstName || "").toLowerCase().includes(query) ||
          (plan.user?.lastName || "").toLowerCase().includes(query) ||
          (plan.user?.phone || "").toLowerCase().includes(query) ||
          (plan.membership?.title || plan.membershipTitle || "")
            .toLowerCase()
            .includes(query) ||
          (plan.status || "").toLowerCase().includes(query)
      );
    },
    async updateStatus(plan, newStatus) {
      try {
        const payload = { status: newStatus };
        const response = await APIService.put(
          `purchaseplan/${plan._id}`,
          payload
        );

        if (response.data.success) {
          await this.getPlans();
          return true;
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data.message,
            life: 3000,
          });
          return false;
        }
      } catch (error) {
        console.error("Error updating plan status:", error);
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            "An error occurred while updating the plan status. Please try again.",
          life: 3000,
        });
        return false;
      }
    },
    async rejectPlan(plan) {
      try {
        // Clear any existing approved plan undo state
        this.approvedPlanId = null;
        this.approvedPlans.delete(plan._id);
        const existingTimeout = this.undoTimeouts.get(plan._id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
          this.undoTimeouts.delete(plan._id);
        }

        // Store the original plan data
        this.rejectedPlans.set(plan._id, { ...plan });
        this.rejectedPlanId = plan._id;
        this.undoAction = 'reject';
        console.log("Stored rejected plan:", plan._id);

        // Update status to rejected
        const success = await this.updateStatus(plan, 'rejected');
        if (!success) {
          this.rejectedPlans.delete(plan._id);
          this.rejectedPlanId = null;
          this.undoAction = null;
          return;
        }

        // Show toast notification
        const toastId = Date.now();
        this.$toast.add({
          severity: "warn",
          summary: "Plan Rejected",
          detail: "Plan has been rejected. Use the Undo button to revert.",
          life: 20000,
        });

        // Show undo button
        this.showUndoButton = true;

        // Set timeout to hide undo button and clear rejected plan
        const timeoutId = setTimeout(() => {
          this.showUndoButton = false;
          this.rejectedPlans.delete(plan._id);
          this.undoTimeouts.delete(plan._id);
          this.rejectedPlanId = null;
          this.undoAction = null;
          this.$toast.remove(toastId);
          console.log("Cleared rejected plan:", plan._id);
        }, 20000);

        this.undoTimeouts.set(plan._id, timeoutId);
      } catch (error) {
        console.error("Error in rejectPlan:", error);
        this.rejectedPlans.delete(plan._id);
        this.rejectedPlanId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to reject plan. Please try again.",
          life: 3000,
        });
      }
    },
    async approvePlan(plan) {
      try {
        // Clear any existing rejected plan undo state
        this.rejectedPlanId = null;
        this.rejectedPlans.delete(plan._id);
        const existingTimeout = this.undoTimeouts.get(plan._id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
          this.undoTimeouts.delete(plan._id);
        }

        // Store the original plan data
        this.approvedPlans.set(plan._id, { ...plan });
        this.approvedPlanId = plan._id;
        this.undoAction = 'approve';
        console.log("Stored approved plan:", plan._id);

        // Update status to confirmed
        const success = await this.updateStatus(plan, 'confirmed');
        if (!success) {
          this.approvedPlans.delete(plan._id);
          this.approvedPlanId = null;
          this.undoAction = null;
          return;
        }

        // Show toast notification
        const toastId = Date.now();
        this.$toast.add({
          severity: "warn",
          summary: "Plan Approved",
          detail: "Plan has been approved. Use the Undo button to revert.",
          life: 20000,
        });

        // Show undo button
        this.showUndoButton = true;

        // Set timeout to hide undo button and clear approved plan
        const timeoutId = setTimeout(() => {
          this.showUndoButton = false;
          this.approvedPlans.delete(plan._id);
          this.undoTimeouts.delete(plan._id);
          this.approvedPlanId = null;
          this.undoAction = null;
          this.$toast.remove(toastId);
          console.log("Cleared approved plan:", plan._id);
        }, 20000);

        this.undoTimeouts.set(plan._id, timeoutId);
      } catch (error) {
        console.error("Error in approvePlan:", error);
        this.approvedPlans.delete(plan._id);
        this.approvedPlanId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to approve plan. Please try again.",
          life: 3000,
        });
      }
    },
    async undoReject(planId) {
      try {
        const plan = this.rejectedPlans.get(planId);
        if (!plan) {
          console.warn("No plan found for undo reject:", planId);
          this.showUndoButton = false;
          this.rejectedPlanId = null;
          this.undoAction = null;
          return;
        }

        // Clear the timeout
        const timeoutId = this.undoTimeouts.get(planId);
        if (timeoutId) {
          clearTimeout(timeoutId);
          this.undoTimeouts.delete(planId);
        }

        // Hide undo button
        this.showUndoButton = false;
        this.rejectedPlanId = null;
        this.undoAction = null;

        // Restore the original status (inprocess)
        const success = await this.updateStatus(plan, 'inprocess');
        if (success) {
          this.rejectedPlans.delete(planId);
          this.$toast.add({
            severity: "success",
            summary: "Undo Successful",
            detail: "Plan rejection has been undone",
            life: 3000,
          });
          console.log("Undo reject successful for plan:", planId);
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Undo Failed",
            detail: "Failed to undo plan rejection",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error in undoReject:", error);
        this.showUndoButton = false;
        this.rejectedPlanId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to undo plan rejection. Please try again.",
          life: 3000,
        });
      }
    },
    async undoApprove(planId) {
      try {
        const plan = this.approvedPlans.get(planId);
        if (!plan) {
          console.warn("No plan found for undo approve:", planId);
          this.showUndoButton = false;
          this.approvedPlanId = null;
          this.undoAction = null;
          return;
        }

        // Clear the timeout
        const timeoutId = this.undoTimeouts.get(planId);
        if (timeoutId) {
          clearTimeout(timeoutId);
          this.undoTimeouts.delete(planId);
        }

        // Hide undo button
        this.showUndoButton = false;
        this.approvedPlanId = null;
        this.undoAction = null;

        // Restore the original status (inprocess)
        const success = await this.updateStatus(plan, 'inprocess');
        if (success) {
          this.approvedPlans.delete(planId);
          this.$toast.add({
            severity: "success",
            summary: "Undo Successful",
            detail: "Plan approval has been undone",
            life: 3000,
          });
          console.log("Undo approve successful for plan:", planId);
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Undo Failed",
            detail: "Failed to undo plan approval",
            life: 3000,
          });
        }
      } catch (error) {
        console.error("Error in undoApprove:", error);
        this.showUndoButton = false;
        this.approvedPlanId = null;
        this.undoAction = null;
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Failed to undo plan approval. Please try again.",
          life: 3000,
        });
      }
    },
  },
};
</script>

<style scoped>
.search-btn {
  border: none;
}

.edit-btn {
  background-color: #10c55b !important;
  border: none;
}

.delete-btn {
  background-color: #e50914 !important;
  border: none;
}

.status-bar {
  display: flex;
  background-color: #f9f9f9;
  justify-content: space-between;
  gap: 20px;
  align-items: center;
}

.approve-btn {
  background-color: #10c55b !important;
  color: #fff !important;
  border: none !important;
}

.reject-btn {
  background-color: #e50914 !important;
  color: #fff !important;
  border: none !important;
}

.undo-btn {
  background-color: #ffa500 !important;
  color: #fff !important;
  border: none !important;
}

.undo-container {
  display: flex;
  align-items: center;
}
</style>