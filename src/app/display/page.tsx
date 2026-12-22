import type { Metadata } from 'next';
import { TVTokenBoard } from '@/components/TVTokenBoard';

export const metadata: Metadata = {
  title: 'TV Token Display • Maa Sharada Medical Store',
  description:
    'Live Express Pickup token display screen with privacy-first alerts and QR ordering.',
};

export default function TVDisplayPage() {
  return <TVTokenBoard />;
}
