/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VideoEntry {
  id: string;
  title: string;
  client: string;
  category: "All" | "Commercials" | "Events" | "Documentaries" | string;
  url: string;
  description: string;
  thumbnailUrl?: string;
}

export interface PackageEntry {
  id: string;
  title: string;
  price: number;
  description: string;
  features: string[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  date: string;
  status: "New" | "Contacted" | string;
}

export interface RateCardMeta {
  fileName: string;
  updatedAt: string;
  hasCustomFile: boolean;
  url: string;
}
