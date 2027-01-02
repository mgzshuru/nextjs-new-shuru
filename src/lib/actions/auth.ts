'use server';

import { getStrapiBaseUrl } from '@/lib/strapi';
import {
  clearSessionCookies,
  getSession,
  getVerifiedUser,
  setSessionCookie,
  type UserSession,
} from '@/lib/session';

const SESSION_CONFIG_ERROR = 'Authentication is temporarily unavailable';

export async function loginAction(data: any) {
  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/auth/local`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifier: data.identifier,
        password: data.password,
      }),
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, error: result.error?.message || 'Invalid credentials' };
    }

    const session: UserSession = {
      jwt: result.jwt,
      user: {
        id: result.user.id,
        username: result.user.username,
        email: result.user.email,
        documentId: result.user.documentId,
      },
    };

    if (!(await setSessionCookie(session))) {
      return { success: false, error: SESSION_CONFIG_ERROR };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'An error occurred' };
  }
}

export async function registerAction(data: any) {
  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/auth/local/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: data.username,
        email: data.email,
        password: data.password,
      }),
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, error: result.error?.message || 'Registration failed' };
    }

    const session: UserSession = {
      jwt: result.jwt,
      user: {
        id: result.user.id,
        username: result.user.username,
        email: result.user.email,
        documentId: result.user.documentId,
      },
    };

    if (!(await setSessionCookie(session))) {
      return { success: false, error: SESSION_CONFIG_ERROR };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'An error occurred' };
  }
}

export async function setOAuthSessionAction(jwt: string) {
  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      return { success: false, error: 'Failed to fetch user profile from Strapi' };
    }

    const user = await res.json();

    const session: UserSession = {
      jwt,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        documentId: user.documentId,
      },
    };

    if (!(await setSessionCookie(session))) {
      return { success: false, error: SESSION_CONFIG_ERROR };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to save session' };
  }
}

export async function logoutAction() {
  await clearSessionCookies();
  return { success: true };
}

export async function updateProfileAction(data: any) {
  const verified = await getVerifiedUser();
  if (!verified) return { success: false, error: 'Not authenticated' };
  const { session, user } = verified;

  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/users/${user.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.jwt}`,
      },
      body: JSON.stringify({
        username: data.username,
        email: data.email,
      }),
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, error: result.error?.message || 'Profile update failed' };
    }

    const updatedSession: UserSession = {
      jwt: session.jwt,
      user: {
        id: result.id,
        username: result.username,
        email: result.email,
        documentId: result.documentId || user.documentId,
      },
    };

    if (!(await setSessionCookie(updatedSession))) {
      return { success: false, error: SESSION_CONFIG_ERROR };
    }

    return { success: true, user: updatedSession.user };
  } catch (err: any) {
    return { success: false, error: err.message || 'An error occurred' };
  }
}

export async function changePasswordAction(data: any) {
  const session = await getSession();
  if (!session) return { success: false, error: 'Not authenticated' };

  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.jwt}`,
      },
      body: JSON.stringify({
        currentPassword: data.currentPassword,
        password: data.password,
        passwordConfirmation: data.passwordConfirmation,
      }),
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, error: result.error?.message || 'Password update failed' };
    }

    const updatedSession: UserSession = {
      jwt: result.jwt,
      user: {
        id: result.user.id,
        username: result.user.username,
        email: result.user.email,
        documentId: result.user.documentId || session.user.documentId,
      },
    };

    if (!(await setSessionCookie(updatedSession))) {
      return { success: false, error: SESSION_CONFIG_ERROR };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'An error occurred' };
  }
}

export async function exchangeOAuthTokenAction(provider: string, accessToken: string) {
  if (!['google', 'linkedin'].includes(provider)) {
    return { success: false, error: 'Unsupported provider' };
  }
  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/auth/${provider}/callback?access_token=${accessToken}`, {
      cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
      return { success: false, error: result.error?.message || 'OAuth exchange failed' };
    }

    const session: UserSession = {
      jwt: result.jwt,
      user: {
        id: result.user.id,
        username: result.user.username,
        email: result.user.email,
        documentId: result.user.documentId,
      },
    };

    if (!(await setSessionCookie(session))) {
      return { success: false, error: SESSION_CONFIG_ERROR };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to complete OAuth exchange' };
  }
}
