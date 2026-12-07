<template>
  <div class="main-container">
    <div class="header-title">
      <h2>Membership Report</h2>
    </div>

    <div class="status-bar">
      <div class="my-2 flex-1">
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
            @input="filteredMembership"
            placeholder="Search"
          />
        </InputGroup>
      </div>

      <div class="my-2 flex items-center gap-2 end-controls">
        <!-- <Button
          v-if="filterType !== 'all'"
          label="Download PDF"
          icon="pi pi-download"
          class="p-button-success w-full md:w-auto"
          @click="downloadPDF"
        /> -->
        <!-- <Dropdown
          v-model="filterType"
          :options="filterOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Filter"
          class="w-full md:w-14rem"
          @change="applyFilter"
        /> -->
        <Button
          v-if="dates && dates.length === 2 && dates[0] && dates[1]"
          label="Download PDF"
          icon="pi pi-download"
          class="p-button-success w-full md:w-auto"
          @click="downloadPDF"
        />
        <DatePicker
          v-model="dates"
          selectionMode="range"
          :manualInput="false"
          placeholder="Select Date Range"
          class="w-full md:w-14rem"
          @update:modelValue="applyFilter"
        />
        <Button
          v-if="dates"
          icon="pi pi-times"
          class="add-category-btn"
          @click="resetDates"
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

        <Column header="Price">
          <template #body="slotProps">
            {{
              slotProps.data.membership?.discount &&
              slotProps.data.membership?.discount !== "0"
                ? slotProps.data.membership.discount
                : slotProps.data.membership?.price
            }}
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
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default {
  data() {
    return {
      planList: [],
      filteredPlans: [],
      searchQuery: "",
      filterType: "all",
      filterOptions: [
        { label: "All", value: "all" },
        { label: "This Month", value: "month" },
        { label: "This Year", value: "year" },
      ],
      dates: null,
    };
  },
  created() {
    this.getMembership();
  },
  methods: {
    resetDates() {
      this.dates = null;
      this.getMembership();
    },
    filteredMembership() {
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

    // async applyFilter() {
    //   const now = new Date();
    //   let params = null;

    //   if (this.filterType === "month") {
    //     let start = new Date(now);
    //     start.setMonth(start.getMonth() - 1);
    //     params = {
    //       startdate: start.toISOString().split("T")[0],
    //       enddate: now.toISOString().split("T")[0],
    //     };
    //   } else if (this.filterType === "year") {
    //     let start = new Date(now);
    //     start.setFullYear(start.getFullYear() - 1);
    //     params = {
    //       startdate: start.toISOString().split("T")[0],
    //       enddate: now.toISOString().split("T")[0],
    //     };
    //   }

    //   await this.getMembership(params);
    // },
    async applyFilter() {
      if (
        this.dates &&
        this.dates.length === 2 &&
        this.dates[0] &&
        this.dates[1]
      ) {
        const [start, end] = this.dates;

        const formatDate = (d) => {
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, "0");
          const day = String(d.getDate()).padStart(2, "0");
          return `${year}-${month}-${day}`;
        };

        const params = {
          startdate: formatDate(start),
          enddate: formatDate(end),
        };

        await this.getMembership(params);
      } else {
        await this.getMembership();
      }
    },

    async getMembership(params) {
      try {
        let url = "purchaseplan/get";

        if (params && params.startdate && params.enddate) {
          url += `?startdate=${params.startdate}&enddate=${params.enddate}`;
        }

        const response = await APIService.get(url);

        if (Array.isArray(response.data.data)) {
          this.planList = response.data.data;
          this.filteredPlans = [...this.planList];
        } else {
          this.$toast.add({
            severity: "error",
            summary: "Error",
            detail: response.data?.message || "Failed to fetch membership",
            life: 3000,
          });
        }
      } catch (error) {
        this.$toast.add({
          severity: "error",
          summary: "Error",
          detail:
            error.response?.data?.message ||
            "An error occurred while fetching membership",
          life: 3000,
        });
        console.error("Error fetching membership:", error);
      }
    },

    downloadPDF() {
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(14);
      doc.text("Membership Report", 14, 12);

      const tableData = this.filteredPlans.map((m) => [
        m.planid ?? "-",
        `${m.user?.firstName ?? ""} ${m.user?.lastName ?? ""}`.trim() || "-",
        m.user?.phone ?? "-",
        new Date(m.createdAt).toLocaleDateString("en-GB"),
        m.membership?.title?.trim() || m.membershipTitle?.trim() || "-",
        m.status ?? "-",
      ]);

      autoTable(doc, {
        head: [
          [
            "Membership Id",
            "User Name",
            "Phone",
            "Date",
            "Plan Name",
            "Status",
          ],
        ],
        body: tableData,
        styles: {
          fontSize: 10,
          cellPadding: 3,
          valign: "middle",
        },
        headStyles: {
          fillColor: [172, 8, 9],
          textColor: 255,
          halign: "left",
        },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 45 },
          2: { cellWidth: 35 },
          3: { cellWidth: 30 },
          4: { cellWidth: 70 },
          5: { cellWidth: 30 },
        },
        theme: "striped",
        tableWidth: "auto",
        margin: { top: 18 },
      });

      // filename logic with date range
      let filename = "Membership_Report";
      if (
        this.dates &&
        this.dates.length === 2 &&
        this.dates[0] &&
        this.dates[1]
      ) {
        const [start, end] = this.dates;
        const formatDate = (d) =>
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            "0"
          )}-${String(d.getDate()).padStart(2, "0")}`;
        filename += `_${formatDate(start)}_to_${formatDate(end)}`;
      } else {
        filename += "_All";
      }

      doc.save(`${filename}.pdf`);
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
  flex-wrap: wrap;
  background-color: #f9f9f9;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}
.status-bar > div {
  flex: 1 1 auto;
  min-width: 180px;
}
.end-controls {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
@media (max-width: 600px) {
  .end-controls {
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    align-items: center;
  }
}
/* .end-controls > * {
  min-width: 140px;
} */
.add-category-btn {
  color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  background-color: #e50914 !important;
  border: none !important;
  height: 40px;
  width: 30px !important;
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
