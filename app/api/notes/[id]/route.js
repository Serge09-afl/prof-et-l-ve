import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Note from '@/models/Note';
import { getUserFromToken } from '@/lib/auth';

// PUT - Modifier une note
export async function PUT(request, { params }) {
  try {
    await connectDB();
    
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

    const updatedNote = await Note.findByIdAndUpdate(
      id,
      {
        matiere,
        note: parseFloat(note),
        commentaire
      },
      { new: true }
    );

    if (!updatedNote) {
      return NextResponse.json(
        { error: 'Note non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: updatedNote._id.toString(),
      eleveId: updatedNote.eleveId.toString(),
      matiere: updatedNote.matiere,
      note: updatedNote.note,
      commentaire: updatedNote.commentaire,
      date: updatedNote.date,
    });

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
    await connectDB();
    
    const user = getUserFromToken(request);
    if (!user || user.role !== 'professeur') {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    const { id } = params;
    const deletedNote = await Note.findByIdAndDelete(id);

    if (!deletedNote) {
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