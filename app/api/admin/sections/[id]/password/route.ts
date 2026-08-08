/**
 * PATCH /api/admin/sections/[id]/password
 * 
 * Update a section's practice password.
 * Only accessible to authenticated admin users.
 * 
 * Request body (one of):
 *   - { password: "CUSTOM6CHARCODE" } — set custom password
 *   - { generate: true } — auto-generate new 6-char random password
 * 
 * Returns:
 *   - { success: true, password: "NEWCODE" } — password updated
 *   - { error: string } — on failure or unauthorized
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyAdminSession } from '../../../auth-utils';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error(
    'Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
  );
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

/**
 * Generate a 6-character random password
 * Uses uppercase letters and numbers 2-9 (avoids confusing 0/O, 1/I/L)
 */
function generatePassword(): string {
  const chars = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  let password = '';
  for (let i = 0; i < 6; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // Verify admin session
  if (!verifyAdminSession(request)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { id: sectionId } = await context.params;
    const body = await request.json();
    const { password, generate } = body;

    // Determine new password
    let newPassword = '';
    if (generate === true) {
      newPassword = generatePassword();
    } else if (typeof password === 'string' && password.length > 0) {
      newPassword = password;
    } else {
      return NextResponse.json(
        { error: 'Provide either password or generate: true' },
        { status: 400 }
      );
    }

    // Update section's practice_password
    const { data, error } = await supabaseAdmin
      .from('sections')
      .update({ practice_password: newPassword })
      .eq('id', sectionId)
      .select('id, name, practice_password')
      .single();

    if (error) {
      console.error('Error updating section password:', error);
      return NextResponse.json(
        { error: 'Failed to update password' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Section not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      password: data.practice_password,
      section_id: data.id,
      section_name: data.name,
    });
  } catch (err) {
    console.error('Error in PATCH /api/admin/sections/[id]/password:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
