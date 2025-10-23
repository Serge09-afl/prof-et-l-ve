import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/lib/auth';

// PUT - Modifier une note
export async function PUT(request, { params }) {
  try {
    const user = getUserFromToken(request);
    if (!user || user.role !== 'professeur') {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { matiere, note, commentaire } = body;

    const updatedNote = db.notes.update(id, {
      matiere,
      note: parseFloat(note),
      commentaire
    });

    if (!updatedNote) {
      return NextResponse.json(
        { error: 'Note non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedNote);

  } catch (error) {
    console.error('Erreur PUT note:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la modification' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer une note
export async function DELETE(request, { params }) {
  try {
    const user = getUserFromToken(request);
    if (!user || user.role !== 'professeur') {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    const { id } = params;
    const deleted = db.notes.delete(id);

    if (!deleted) {
      return NextResponse.json(
        { error: 'Note non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Note supprimée' });

  } catch (error) {
    console.error('Erreur DELETE note:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression' },
      { status: 500 }
    );
  }
}