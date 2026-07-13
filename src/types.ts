import { z } from 'zod';

export type Category = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type User = {
  id: string;
  device_token: string | null;
  phone_number: string | null;
  name: string | null;
  tags: string[];
  push_subscription: any | null;
  created_at: string;
  last_active_at: string;
};

export type Opportunity = {
  id: string;
  title: string;
  category_id: string;
  description: string;
  location: string | null;
  contact_info: string;
  source: string | null;
  status: 'active' | 'expired' | 'draft';
  created_by: string;
  created_at: string;
  expires_at: string | null;
};

export type Interaction = {
  id: string;
  user_id: string;
  opportunity_id: string;
  action: 'served' | 'asked_about' | 'applied' | 'dismissed';
  created_at: string;
};
