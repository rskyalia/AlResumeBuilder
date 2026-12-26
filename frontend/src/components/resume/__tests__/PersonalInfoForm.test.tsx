import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { Resume } from '@/types/resume';
import apiClient from '@/lib/api-client';
import { PersonalInfoForm } from '../PersonalInfoForm';

vi.mock('@/lib/api-client', () => ({
  default: { patch: vi.fn(), post: vi.fn() },
}));

const resume: Resume = {
  id: 'cv1', user_id: 'user1', title: 'Desainer', template: 'default',
  full_name: null, address: null, phone: null, summary: null,
  is_public: false, public_slug: null, created_at: '', updated_at: '',
};

function setup() {
  const props = { resumeId: resume.id, resume, onSaved: vi.fn() };
  const view = render(<PersonalInfoForm {...props} />);
  return {
    user: userEvent.setup(),
    props,
    view,
    name: screen.getByRole('textbox', { name: 'Nama lengkap' }),
    save: screen.getByRole('button', { name: 'Simpan perubahan' }),
  };
}

describe('Info pribadi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('mempertahankan draf saat foto dan akses publik berubah', async () => {
    const { user, view, props, name, save } = setup();
    await user.type(name, 'Rani');
    const file = new File(['png'], 'profil.png', { type: 'image/png' });
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { data: { photo_url: '/profil.png' } } });
    await user.upload(view.container.querySelector<HTMLInputElement>('input[type=file]')!, file);
    expect(apiClient.post).toHaveBeenCalledWith('/api/resumes/cv1/photo', expect.any(FormData), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    expect(props.onSaved).toHaveBeenCalledWith({ photo_url: '/profil.png' });
    view.rerender(<PersonalInfoForm {...props} resume={{ ...resume, photo_url: '/profil.png', is_public: true }} />);
    expect(name).toHaveValue('Rani');
    expect(save).toBeEnabled();
  });

  it('menolak nama kosong dan mengarahkan fokus ke kolom yang perlu diperbaiki', async () => {
    const { user, name, save } = setup();
    await user.type(name, '   ');
    await user.click(save);
    expect(await screen.findByRole('alert')).toHaveTextContent('Isi nama lengkap.');
    expect(name).toHaveFocus();
    expect(apiClient.patch).not.toHaveBeenCalled();
  });

  it('bisa mencoba lagi setelah gagal dan membatalkan edit ke versi tersimpan terakhir', async () => {
    const { user, name, save, props } = setup();
    const summary = screen.getByRole('textbox', { name: 'Ringkasan profil' });
    expect(save).toBeDisabled();
    await user.type(name, 'Rani');
    await user.type(summary, 'UI');
    expect(screen.getByText('2 / 2000')).toBeInTheDocument();

    vi.mocked(apiClient.patch).mockRejectedValueOnce(new Error('Offline'));
    await user.click(save);
    expect(await screen.findByRole('alert')).toHaveTextContent('Gagal menyimpan');
    expect(name).toHaveValue('Rani');

    const updated = { ...resume, full_name: 'Rani', summary: 'UI' };
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: { data: { resume: updated } } });
    await user.click(save);
    expect(await screen.findByText('Tersimpan')).toBeInTheDocument();
    expect(props.onSaved).toHaveBeenCalledWith(expect.objectContaining({ full_name: 'Rani', summary: 'UI' }));
    expect(save).toBeDisabled();

    await user.type(name, ' Baru');
    await user.click(screen.getByRole('button', { name: 'Batalkan perubahan' }));
    expect(name).toHaveValue('Rani');
    expect(save).toBeDisabled();
  });
});
