import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  eleveId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  professeurId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  matiere: {
    type: String,
    required: true,
  },
  note: {
    type: Number,
    required: true,
    min: 0,
    max: 20,
  },
  commentaire: {
    type: String,
    default: '',
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Note || mongoose.model('Note', NoteSchema);