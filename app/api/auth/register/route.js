import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { nom, prenom, email, password, role } = body;

    // Validation
    if (!nom || !prenom || !email || !password) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = db.users.findByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }

    // Hasher le mot de passe
    const hashedPassword = await hashPassword(password);

    // Créer l'utilisateur
    const newUser = db.users.create({
      nom,
      prenom,
      email,
      password: hashedPassword,
      role: role || 'eleve', // Par défaut élève
    });

    // Générer le token
    const token = generateToken(newUser);

    // Ne pas renvoyer le mot de passe
    const { password: _, ...userWithoutPassword } = newUser;

    return NextResponse.json({
      message: 'Inscription réussie',
      user: userWithoutPassword,
      token,
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur inscription:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'inscription' },
      { status: 500 }
    );
  }
}