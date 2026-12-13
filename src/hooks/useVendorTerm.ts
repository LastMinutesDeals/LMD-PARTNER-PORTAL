// NEW IMPLEMENTATION START
"use client";

import { useVendorContext } from "@/contexts/VendorContext";
import { useTranslation } from "react-i18next";

export function useVendorTerm() {
    const { vendorType } = useVendorContext();
    const { t } = useTranslation("vendor");

    const term = (key: string, defaultValue?: string): string => {
        // Try vendor-specific full key first
        const fullKey = `vendorTypes.${vendorType}.${key}`;
        const value = t(fullKey, { defaultValue: "" });
        if (value) return value;

        // Try retail fallback
        const fallback = t(`vendorTypes.Retail.${key}`, {
            defaultValue: "",
        });
        if (fallback) return fallback;

        // Try direct key (for ui.* elements)
        const directValue = t(key, { defaultValue: "" });
        if (directValue) return directValue;

        // Finally return defaultValue
        return defaultValue || key;
    };

    return { term };
}
// NEW IMPLEMENTATION END