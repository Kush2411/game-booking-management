<template>
  <div class="login-back">
    <div class="login-box">
      <h2 class="login-title">Forgot Password</h2>

      <div class="form">
        <!-- Step 1: Email -->
        <div v-if="!otpSent && !passwordStep" class="form-field">
          <InputText
            v-model="vmodel.email"
            id="email"
            type="email"
            placeholder="Enter Email"
            :class="{ 'p-invalid': v$.vmodel.email.$error }"
          />
          <span
            v-if="v$.vmodel.email.$error && v$.vmodel.email.required.$invalid"
            class="p-error mt-2 ml-1"
          >
            {{ v$.vmodel.email.required.$message.replace("Value", "Email") }}
          </span>
          <span
            v-else-if="v$.vmodel.email.$error && v$.vmodel.email.email.$invalid"
            class="p-error mt-2 ml-1"
          >
            Please enter a valid email address
          </span>
        </div>

        <!-- Step 2: OTP -->
        <div v-else-if="otpSent && !passwordStep" class="form-field">
          <InputOtp v-model="vmodel.otp" :length="6" class="form-field-otp" />
          <span
            v-if="!vmodel.otp && otpError"
            class="p-error mt-2 ml-1 form-field-otp"
          >
            Please enter OTP
          </span>
        </div>

        <!-- Step 3: New Password -->
        <div v-else class="form-field password-wrapper">
          <InputText
            v-model="vmodel.password"
            id="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Password"
             style="width: 100%;"
          />
          <!-- 👁 Toggle Password Visibility -->
          <i
            :class="
              showPassword
                ? 'pi pi-eye-slash password-toggle-icon'
                : 'pi pi-eye password-toggle-icon'
            "
            @click="togglePasswordVisibility"
          ></i>
        </div>

        <!-- Submit Button -->
        <Button
          :label="
            !otpSent
              ? 'Send OTP'
              : passwordStep
              ? 'Reset Password'
              : 'Verify OTP'
          "
          @click="
            !otpSent
              ? sendEmail()
              : passwordStep
              ? resetPassword()
              : verifyOtp()
          "
          :loading="submitted"
          class="w-full"
        />
      </div>
    </div>
  </div>
</template>

<script>
import APIService from "@/services/api.service";
import { useVuelidate } from "@vuelidate/core";
import { required, email } from "@vuelidate/validators";

export default {
  setup() {
    return { v$: useVuelidate() };
  },
  data() {
    return {
      vmodel: {
        email: "",
        otp: "",
        password: "",
      },
      submitted: false,
      otpSent: false,
      otpError: false,
      passwordStep: false,
      passwordError: false,
      showPassword: false,
    };
  },
  validations() {
    return {
      vmodel: {
        email: { required, email },
      },
    };
  },
  methods: {
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    async sendEmail() {
      this.v$.vmodel.email.$touch();
      if (this.v$.vmodel.$invalid) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail: "Please enter a valid email",
          life: 3000,
        });
        return;
      }

      const payload = { email: this.vmodel.email };
      this.submitted = true;

      try {
        const response = await APIService.post("user/send-otp", payload);
        if (response.data.success) {
          this.otpSent = true;
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data?.message || "OTP sent to your email",
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Failed",
            detail: response.data?.message || "Something went wrong",
            life: 3000,
          });
        }
      } finally {
        this.submitted = false;
      }
    },

    async verifyOtp() {
      if (!this.vmodel.otp || this.vmodel.otp.length !== 6) {
        this.otpError = true;
        return;
      }
      this.otpError = false;
      this.submitted = true;

      try {
        const response = await APIService.post("user/verify-otp", {
          email: this.vmodel.email,
          otp: this.vmodel.otp,
        });

        if (response.data.success) {
          this.passwordStep = true; // Move to new password step
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data?.message || "OTP verified",
            life: 3000,
          });
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Failed",
            detail: response.data?.message || "Invalid OTP",
            life: 3000,
          });
        }
      } finally {
        this.submitted = false;
      }
    },

    async resetPassword() {
      if (!this.vmodel.password) {
        this.passwordError = true;
        return;
      }
      this.passwordError = false;
      this.submitted = true;

      try {
        const response = await APIService.post("user/reset-password", {
          email: this.vmodel.email,
          newPassword: this.vmodel.password,
          otp: this.vmodel.otp, 
        });

        if (response.data.success) {
          this.$toast.add({
            severity: "success",
            summary: "Success",
            detail: response.data?.message || "Password reset successfully",
            life: 3000,
          });

          this.$router.push("/login");
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Failed",
            detail: response.data?.message || "Failed to reset password",
            life: 3000,
          });
        }
      } finally {
        this.submitted = false;
      }
    },
  },
};
</script>
<style scoped>
.login-back {
  background: url("./assets/images/back.jpg") no-repeat center center;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  text-align: center;
}

.login-box {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0px 10px 30px rgba(24, 28, 33, 0.1);
  width: 420px;
  text-align: center;
}

.login-title {
  font-size: 24px;
  font-weight: bold;
  color: #000;
  margin-bottom: 1.5rem;
  font-family: "Orbitron";
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.form-field-otp {
  display: flex;
  justify-content: center;
  text-align: center;
}

.p-button {
  width: 100%;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  background: #e50914 !important;
  color: #fff !important;
  border: 2px solid #e50914 !important;
  font-family: "Orbitron";
}

.p-error {
  color: #dc3742;
}
.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.password-toggle-icon {
  position: absolute;
  top:10px;
  right: 10px;
  cursor: pointer;
  font-size: 18px;
  color: #7c7c7c;
}
</style>
