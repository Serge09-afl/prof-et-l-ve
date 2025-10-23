import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';

// GET - Récupérer les utilisateurs
export async function GET(request) {
  try {
    const user = getUserFromToken(request);
    if (!user || user.role !== 'professeur') {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    let users = db.users.findAll();

    // Filtrer par rôle si spécifié
    if (role) {
      users = users.filter(u => u.role === role);
    }

    // Ne pas renvoyer les mots de passe
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);

    return NextResponse.json(usersWithoutPasswords);

  } catch (error) {
    console.error('Erreur GET users:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des utilisateurs' },
      { status: 500 }
    );
  }
}