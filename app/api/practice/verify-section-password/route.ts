/**
 * POST /api/practice/verify-section-password
 * 
 * Verify a student's section password for practice mode.
 * This endpoint is NOT protected (no admin session required).
 * It's a classroom management gate, not a security-critical operation.
 * 
 * Request body:
 *   - section_id: string (required)
 *   - password: string (required)
 * 
 * Returns: { success: true } or { error: string }
 * 
 * Note: This is intentionally simple — just checks plain text against stored password.
 * The gate resets on every section click (no client-side storage of unlock state).
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { section_id, password } = body;

    if (!section_id || !password) {
      return NextResponse.json(
        { error: 'Missing required fields: section_id, password' },
        { status: 400 }
      );
    }

    // Fetch section to verify password
    const { data: section, error: fetchError } = await supabaseAdmin
      .from('sections')
      .select('id, name, practice_password')
      .eq('id', section_id)
      .single();

    if (fetchError || !section) {
      console.error('Error fetching section:', fetchError);
      return NextResponse.json(
        { error: 'Section not found' },
        { status: 404 }
      );
    }

    // Compare password (plain string comparison — low-stakes gate)
    if (section.practice_password !== password) {
      return NextResponse.json(
        { error: 'Incorrect password, please check with your teacher' },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error in POST /api/practice/verify-section-password:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
