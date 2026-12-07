<template>
  <div class="main-container">
    <div class="game-header">
      <p class="text-xl font-bold mb-4">Membership</p>
      <Button @click="BackToMembershipList" class="back-btn">Back</Button>
    </div>

    <div class="surface-0 rounded-lg p-4">
      <div class="text-lg font-semibold mb-2">Basic Details</div>

      <div class="my-3">
        <label for="title" class="block mb-1 font-medium">
          Title <span class="text-red-500">*</span>
        </label>
        <InputRequiredText
          id="title"
          v-model="vmodel.title"
          class="w-full"
          placeholder="Enter Membership Title"
          :validation="v$.vmodel.title"
          PropName="Membership Title"
        />
      </div>

      <div class="mt-3">
        <label for="desc" class="block mb-1 font-medium"> Description </label>
        <div
          v-for="(desc, index) in vmodel.description"
          :key="index"
          class="flex items-center gap-2 mb-2"
        >
          <InputText
            v-model="vmodel.description[index]"
            class="w-full"
            placeholder="Enter feature"
          />
          <Button
            icon="pi pi-trash"
            severity="danger"
            text
            @click="removeDescription(index)"
          />
        </div>
        <small v-if="v$.vmodel.description.$error" class="p-error">
          {{ v$.vmodel.description.$errors[0].$message }}
        </small>

        <Button
        v-if="vmodel.description.length < 6"
          label="Add Description"
          icon="pi pi-plus"
          text
          @click="addDescription"
        />
      </div>

      <div class="grid mt-3">
        <!-- Price -->
        <div class="col-12 md:col-6">
          <label class="block font-medium mb-1">
            Old Price <span class="text-red-500">*</span>
          </label>
          <InputNumber
            id="price"
            v-model="vmodel.price"
            class="w-full"
            placeholder="Enter price"
            :validation="v$.vmodel.price"
          />
          <small v-if="v$.vmodel.price.$error" class="p-error">
            Price is required
          </small>
        </div>

        <div class="col-12 md:col-6">
          <label class="block font-medium mb-1"> New Price </label>
          <InputRequiredText
            id="discount"
            v-model="vmodel.discount"
            class="w-full"
            placeholder="Enter New Price"
          />
        </div>
      </div>
    </div>

    <div class="flex justify-content-end my-4">
      <Button
        label="Save"
        severity="success"
        class="w-40 btn-theme"
        @click="SaveMembership"
      />
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
import { required, helpers } from "@vuelidate/validators";

export default {
  name: "MembershipAdd",
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      vmodel: {
        title: "",
        description: [""],
        price: "",
        discount: "",
      },
      membershipId: null,
    };
  },
  validations() {
    return {
      vmodel: {
        title: { required },
        price: { required },
        description: {
          required,
          atLeastOne: helpers.withMessage(
            "At least one feature is required",
            (value) =>
              Array.isArray(value) && value.some((d) => d && d.trim() !== "")
          ),
        },
      },
    };
  },
  methods: {
    addDescription() {
      this.vmodel.description.push("");
    },
    removeDescription(index) {
      this.vmodel.description.splice(index, 1);
    },
    BackToMembershipList() {
      this.$router.push({ name: "MembershipList" });
      window.scrollTo(0, 0);
    },
    async getMembershipById(id) {
      try {
        const response = await APIService.get(`membership/get/${id}`);
        if (response.data.success && response.data.success === true) {
          const membership = response.data.data;

          // Store the ID for update usage
          this.membershipId = membership._id;

          // Map API response into vmodel
          this.vmodel.title = membership.title;
          this.vmodel.description = membership.features || [""];
          this.vmodel.price = membership.price;
          this.vmodel.discount = membership.discount;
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
    async SaveMembership() {
      this.v$.vmodel.$touch();
      if (this.v$.vmodel.$invalid) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please correct the validation",
          life: 3000,
        });
        window.scrollTo(0, 0);
        return false;
      }

      // if (this.vmodel.discount > 100) {
      //   this.$toast.add({
      //     severity: "error",
      //     summary: "Error",
      //     detail: "Discount cannot be more than 100",
      //     life: 3000,
      //   });
      //   return;
      // }

      const payload = {
        title: this.vmodel.title,
        features: this.vmodel.description,
        price: this.vmodel.price,
        discount: this.vmodel.discount,
      };

      try {
        let response;
        if (this.membershipId) {
          response = await APIService.put(
            `membership/${this.membershipId}`,
            payload
          );
        } else {
          response = await APIService.post("membership/create", payload);
        }
        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data.message,
            life: 3000,
          });
          this.$router.push({ name: "MembershipList" });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "An error occurred while saving the membership",
          life: 3000,
        });
      }
    },
  },
  mounted() {
    const id = this.$route.params.id;
    if (id) {
      this.getMembershipById(id);
    }
  },
};
</script>

<style scoped>
.btn-theme {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
}

.back-btn {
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
</style>
