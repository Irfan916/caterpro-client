"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiSave } from "react-icons/fi";
import { toast } from "react-toastify";
import { updateProfileAction } from "@/app/actions";
import ImageField from "@/components/dashboard/ImageField";
import type { AppUser } from "@/types";

export default function ProfileForm({
  profile, showBusiness = false,
}: {
  profile: AppUser;
  showBusiness?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(profile.name ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [address, setAddress] = useState(profile.address ?? "");
  const [image, setImage] = useState(profile.image ?? "");
  const [businessName, setBusinessName] = useState(profile.businessName ?? "");
  const [businessDescription, setBusinessDescription] = useState(profile.businessDescription ?? "");
  const [businessImage, setBusinessImage] = useState(profile.businessImage ?? "");
  const [contactNumber, setContactNumber] = useState(profile.contactNumber ?? "");
  const [businessAddress, setBusinessAddress] = useState(profile.businessAddress ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    setLoading(true);
    const result = await updateProfileAction({
      name: name.trim(),
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      image: image.trim() || undefined,
      ...(showBusiness
        ? {
            businessName: businessName.trim() || undefined,
            businessDescription: businessDescription.trim() || undefined,
            businessImage: businessImage.trim() || undefined,
            contactNumber: contactNumber.trim() || undefined,
            businessAddress: businessAddress.trim() || undefined,
          }
        : {}),
    });
    setLoading(false);
    if (result.ok) {
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }
  }

  const field = (
    label: string, id: string, value: string, set: (v: string) => void,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label className="label" htmlFor={id}><span className="label-text font-semibold">{label}</span></label>
      <input id={id} value={value} onChange={(e) => set(e.target.value)}
        className="input input-bordered w-full" {...props} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="card-paper rounded-3xl p-6 sm:p-8">
      <h3>About you</h3>
      <p className="font-hand text-2xl leading-tight text-primary">so hosts know whose door to knock on</p>
      <div className="mt-2 grid gap-1 sm:grid-cols-2 sm:gap-x-5">
        {field("Full name", "profile-name", name, setName, { autoComplete: "name" })}
        <div>
          <label className="label" htmlFor="profile-email"><span className="label-text font-semibold">Email</span></label>
          <input id="profile-email" value={profile.email} disabled className="input input-bordered w-full opacity-70" />
          <p className="mt-1 text-xs opacity-60">Email can’t be changed — it’s your login.</p>
        </div>
        {field("Phone", "profile-phone", phone, setPhone, { type: "tel", placeholder: "+880 1…" })}
        {field("Address", "profile-address", address, setAddress, { placeholder: "House, road, area, city" })}
      </div>
      <ImageField label="Profile photo" id="profile-image" value={image} onChange={setImage} />

      {showBusiness && (
        <>
          <div className="dashed-rule my-7" aria-hidden="true" />
          <h3>Your catering business</h3>
          <p className="font-hand text-2xl leading-tight text-primary">the name on the door, the story on the menu</p>
          <div className="mt-2 grid gap-1 sm:grid-cols-2 sm:gap-x-5">
            {field("Business name", "biz-name", businessName, setBusinessName, { placeholder: "e.g. Rahman Royal Catering" })}
            {field("Contact number", "biz-contact", contactNumber, setContactNumber, { type: "tel", placeholder: "+880 1…" })}
          </div>
          <div>
            <label className="label" htmlFor="biz-desc"><span className="label-text font-semibold">Business description</span></label>
            <textarea id="biz-desc" value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)} rows={3}
              placeholder="Family-run since 2012, famous for kacchi and borhani…"
              className="textarea textarea-bordered w-full" />
          </div>
          {field("Business address", "biz-address", businessAddress, setBusinessAddress, { placeholder: "Kitchen address" })}
          <ImageField label="Business photo / logo" id="biz-image" value={businessImage} onChange={setBusinessImage} />
        </>
      )}

      <button type="submit" className="btn btn-primary mt-7" disabled={loading}>
        {loading ? <span className="loading loading-spinner loading-sm" /> : <FiSave />}
        Save Profile
      </button>
    </form>
  );
}
