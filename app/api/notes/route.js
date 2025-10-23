import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';

// GET - Récupérer les notes
export async function GET(request) {
  try {
    const user = getUserFromToken(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    let notes;
    if (user.role === 'professeur') {
      // Le professeur voit toutes les notes
      notes = db.notes.findAll();
    } else {
      // L'élève voit seulement ses notes
      notes = db.notes.findByEleveId(user.id);
    }

    // Enrichir avec les infos des élèves
    const notesAvecEleves = notes.map(note => {
      const eleve = db.users.findById(note.eleveId);
      return {
        ...note,
        eleve: eleve ? {
          id: eleve.id,
          nom: eleve.nom,
          prenom: eleve.prenom
        } : null
      };
    });

    return NextResponse.json(notesAvecEleves);

  } catch (error) {
    console.error('Erreur GET notes:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des notes' },
      { status: 500 }
    );
  }
}

// POST - Créer une note (professeur uniquement)
export async function POST(request) {
  try {
    const user = getUserFromToken(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    if (user.role !== 'professeur') {
      return NextResponse.json(
        { error: 'Accès refusé - Professeurs uniquement' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { eleveId, matiere, note, commentaire } = body;

    // Validation
    if (!eleveId || !matiere || note === undefined) {
      return NextResponse.json(
        { error: 'eleveId, matiere et note sont requis' },
        { status: 400 }
      );
    }

    // Vérifier que l'élève existe
    const eleve = db.users.findById(eleveId);
    if (!eleve || eleve.role !== 'eleve') {
      return NextResponse.json(
        { error: 'Élève non trouvé' },
        { status: 404 }
      );
    }

    // Créer la note
    const newNote = db.notes.create({
      eleveId: parseInt(eleveId),
      matiere,
      note: parseFloat(note),
      commentaire: commentaire || '',
      professeurId: user.id
    });

    return NextResponse.json(newNote, { status: 201 });

  } catch (error) {
    console.error('Erreur POST note:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la note' },
      { status: 500 }
    );
  }
}