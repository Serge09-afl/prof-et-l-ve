import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

// GET - Récupérer les utilisateurs
export async function GET(request) {
  try {
    await connectDB();
    
    const user = getUserFromToken(request);
    if (!user || user.role !== 'professeur') {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    let query = {};
    if (role) {
      query.role = role;
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    const usersResponse = users.map(u => ({
      id: u._id.toString(),
      nom: u.nom,
      prenom: u.prenom,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));

    return NextResponse.json(usersResponse);

  } catch (error) {
    console.error('Erreur GET users:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des utilisateurs' },
      { status: 500 }
    );
  }
}