import './RecipeNotes.css'
import { useEffect, useState } from 'react'
import { Save, Trash2, StickyNote } from 'lucide-react'
import { useLanguage } from '../Context/LanguageContext'

function RecipeNotes({ recipeId, recipeTitle }) {
  const { isArabic } = useLanguage()

  const storageKey = `chefbook_recipe_notes_v1_${recipeId}`

  const [note, setNote] = useState('')
  const [savedNote, setSavedNote] = useState('')
  const [feedback, setFeedback] = useState('')

  // Load the saved note for this recipe.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey) || ''

      setNote(saved)
      setSavedNote(saved)
      setFeedback('')
    } catch (error) {
      console.error('Could not load recipe note:', error)
    }
  }, [storageKey])

  // Save or update the note.
  function handleSave() {
    const cleanedNote = note.trim()

    if (!cleanedNote) {
      setFeedback('empty')
      return
    }

    try {
      localStorage.setItem(storageKey, cleanedNote)

      setNote(cleanedNote)
      setSavedNote(cleanedNote)
      setFeedback('saved')
    } catch (error) {
      console.error('Could not save recipe note:', error)
      setFeedback('error')
    }
  }

  // Delete the saved note.
  function handleDelete() {
    try {
      localStorage.removeItem(storageKey)

      setNote('')
      setSavedNote('')
      setFeedback('deleted')
    } catch (error) {
      console.error('Could not delete recipe note:', error)
      setFeedback('error')
    }
  }

  const hasSavedNote = Boolean(savedNote)
  const hasChanges = note.trim() !== savedNote

  return (
    <section
      className="recipe-notes"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="recipe-notes-header">
        <div className="recipe-notes-title">
          <span className="recipe-notes-icon">
            <StickyNote size={21} />
          </span>

          <div>
            <span className="recipe-notes-eyebrow">
              {isArabic ? 'تجربتك الخاصة' : 'YOUR PERSONAL EXPERIENCE'}
            </span>

            <h2>
              {isArabic ? 'ملاحظاتي على الوصفة' : 'My Cooking Notes'}
            </h2>

            <p>
              {isArabic
                ? 'سجّل التعديلات والإضافات التي جربتها على هذه الوصفة.'
                : 'Save the changes and ingredients you tried with this recipe.'}
            </p>
          </div>
        </div>
      </div>

      {recipeTitle && (
        <div className="recipe-notes-recipe-name" dir="auto">
          {recipeTitle}
        </div>
      )}

      <textarea
        className="recipe-notes-textarea"
        value={note}
        onChange={(event) => {
          setNote(event.target.value)
          setFeedback('')
        }}
        placeholder={
          isArabic
            ? 'مثلاً: أضفت كريمة ومشروم وقللت الملح، والطعم بقى أحلى...'
            : 'For example: I added cream and mushrooms, reduced the salt, and the result was delicious...'
        }
        rows={5}
        dir="auto"
        aria-label={
          isArabic ? 'ملاحظاتي على الوصفة' : 'My cooking notes'
        }
      />

      <div className="recipe-notes-actions">
        <button
          type="button"
          className="recipe-notes-save"
          onClick={handleSave}
          disabled={!note.trim() || !hasChanges}
        >
          <Save size={17} />
          {isArabic
            ? hasSavedNote
              ? 'تحديث الملاحظة'
              : 'حفظ الملاحظة'
            : hasSavedNote
              ? 'Update Note'
              : 'Save Note'}
        </button>

        {hasSavedNote && (
          <button
            type="button"
            className="recipe-notes-delete"
            onClick={handleDelete}
          >
            <Trash2 size={17} />
            {isArabic ? 'حذف الملاحظة' : 'Delete Note'}
          </button>
        )}
      </div>

      {feedback && (
        <p
          className={`recipe-notes-feedback ${feedback}`}
          role="status"
        >
          {feedback === 'saved'
            ? isArabic
              ? 'تم حفظ ملاحظتك بنجاح.'
              : 'Your note has been saved successfully.'
            : feedback === 'deleted'
              ? isArabic
                ? 'تم حذف الملاحظة.'
                : 'Your note has been deleted.'
              : feedback === 'empty'
                ? isArabic
                  ? 'اكتب ملاحظتك أولاً.'
                  : 'Please write a note first.'
                : isArabic
                  ? 'حدث خطأ أثناء حفظ الملاحظة. حاول مرة أخرى.'
                  : 'Something went wrong. Please try again.'}
        </p>
      )}

      <span className="recipe-notes-storage-hint">
        {isArabic
          ? 'ملاحظاتك محفوظة على هذا الجهاز فقط.'
          : 'Your notes are saved on this device only.'}
      </span>
    </section>
  )
}

export default RecipeNotes
