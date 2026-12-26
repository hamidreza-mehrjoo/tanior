"use client";

import { Plus, Trash2 } from "lucide-react";

import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type CustomerInfoContact = { title: string; phone_number: string };

export type CustomerInfoValue = {
  businessName: string;
  businessActivity: string;
  businessAddress: string;
  description: string;
  contacts: CustomerInfoContact[];
};

export const emptyCustomerInfo: CustomerInfoValue = {
  businessName: "",
  businessActivity: "",
  businessAddress: "",
  description: "",
  contacts: [],
};

export function CustomerInfoFields({
  value,
  onChange,
  idPrefix,
}: {
  value: CustomerInfoValue;
  onChange: (next: CustomerInfoValue) => void;
  idPrefix: string;
}) {
  const updateContact = (index: number, field: keyof CustomerInfoContact, next: string) => {
    onChange({
      ...value,
      contacts: value.contacts.map((contact, rowIndex) =>
        rowIndex === index ? { ...contact, [field]: next } : contact,
      ),
    });
  };

  return (
    <div className="space-y-4">
      <Field label="نام کسب‌وکار" htmlFor={`${idPrefix}_business_name`} required>
        <Input
          id={`${idPrefix}_business_name`}
          value={value.businessName}
          onChange={(event) => onChange({ ...value, businessName: event.target.value })}
          placeholder="مثلاً گالری طلای افتخاری"
        />
      </Field>

      <Field label="زمینه فعالیت" htmlFor={`${idPrefix}_business_activity`} required>
        <Input
          id={`${idPrefix}_business_activity`}
          value={value.businessActivity}
          onChange={(event) => onChange({ ...value, businessActivity: event.target.value })}
          placeholder="مثلاً طلا فروشی"
        />
      </Field>

      <Field label="آدرس" htmlFor={`${idPrefix}_business_address`} required>
        <Input
          id={`${idPrefix}_business_address`}
          value={value.businessAddress}
          onChange={(event) => onChange({ ...value, businessAddress: event.target.value })}
          placeholder="مثلاً تهران، خیابان ولیعصر"
        />
      </Field>

      <Field label="توضیحات" htmlFor={`${idPrefix}_description`} required>
        <Textarea
          id={`${idPrefix}_description`}
          rows={4}
          value={value.description}
          onChange={(event) => onChange({ ...value, description: event.target.value })}
          placeholder="توضیحات مشتری درباره کسب‌وکار"
        />
      </Field>

      <div className="border-t border-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">شماره‌های تماس</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...value,
                contacts: [...value.contacts, { title: "", phone_number: "" }],
              })
            }
            disabled={value.contacts.length >= 5}
          >
            <Plus className="size-4" aria-hidden="true" />
            افزودن شماره تماس
          </Button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">حداکثر ۵ شماره تماس.</p>

        {value.contacts.length === 0 ? (
          <p className="mt-3 rounded-xl bg-muted px-3 py-3 text-xs text-muted-foreground">
            شماره تماسی ثبت نشده است.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {value.contacts.map((contact, index) => (
              <div key={index} className="rounded-xl border border-border bg-background p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">شماره تماس {index + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...value,
                        contacts: value.contacts.filter((_, rowIndex) => rowIndex !== index),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    حذف
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    value={contact.title}
                    onChange={(event) => updateContact(index, "title", event.target.value)}
                    placeholder="عنوان (مثلاً دفتر مرکزی)"
                    aria-label={`عنوان شماره تماس ${index + 1}`}
                  />
                  <Input
                    value={contact.phone_number}
                    onChange={(event) => updateContact(index, "phone_number", event.target.value)}
                    placeholder="02112345678"
                    dir="ltr"
                    aria-label={`شماره تماس ${index + 1}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
