import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Note from '@/models/Note';
import User from '@/models/User';
import { getUserFromToken } from '@/lib/auth';

// GET - Récupérer les notes
export async function GET(request) {
  try {
    await connectDB();
    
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
      notes = await Note.find().sort({ date: -1 });
    } else {
      // L'élève voit seulement ses notes
      notes = await Note.find({ eleveId: user.id }).sort({ date: -1 });
    }

    // Enrichir avec les infos des élèves
    const notesAvecEleves = await Promise.all(
      notes.map(async (note) => {
        const eleve = await User.findById(note.eleveId);
        return {
          id: note._id.toString(),
          eleveId: note.eleveId.toString(),
          matiere: note.matiere,
          note: note.note,
          commentaire: note.commentaire,
          date: note.date,
          eleve: eleve ? {
            id: eleve._id.toString(),
            nom: eleve.nom,
            prenom: eleve.prenom
          } : null
        };
      })
    );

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
    await connectDB();
    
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
    const eleve = await User.findById(eleveId);
    if (!eleve || eleve.role !== 'eleve') {
      return NextResponse.json(
        { error: 'Élève non trouvé' },
        { status: 404 }
      );
    }

    // Créer la note
    const newNote = await Note.create({
      eleveId,
      matiere,
      note: parseFloat(note),
      commentaire: commentaire || '',
      professeurId: user.id,
    });

    return NextResponse.json({
      id: newNote._id.toString(),
      eleveId: newNote.eleveId.toString(),
      matiere: newNote.matiere,
      note: newNote.note,
      commentaire: newNote.commentaire,
      date: newNote.date,
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur POST note:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la note' },
      { status: 500 }
    );
  }
}