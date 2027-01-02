import { redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { type Locale } from '@/lib/i18n';
import { getVerifiedUser } from '@/lib/session';
import { ProfileClient } from '@/components/profile/profile-client';
import { buildMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ locale: Locale }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return buildMetadata({
    locale,
    path: '/profile',
    title: t('profile') || 'User Profile',
    description: 'Manage your profile and account settings.',
    noIndex: true,
  });
}

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Retrieve user session
  const verified = await getVerifiedUser();
  if (!verified) {
    redirect(`/api/auth/session/clear?locale=${locale}`);
  }

  return (
    <main className="flex-1 bg-background">
      <ProfileClient
        user={verified.user}
        locale={locale}
      />
    </main>
  );
}
