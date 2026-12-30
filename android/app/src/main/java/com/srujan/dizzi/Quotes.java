package com.srujan.dizzi;
import java.util.Calendar;
public class Quotes {
  public static final String[][] ALL = {{"You do not rise to the level of your goals. You fall to the level of your habits.","James Clear"},
{"Courage is not having the strength to go on. It is going on when you do not have the strength.","Theodore Roosevelt"},
{"Wealth is what you do not see. It is the freedom sitting quietly in the background.","Morgan Housel"},
{"We accept the love we think we deserve.","Stephen Chbosky"},
{"Nobody is coming to save you. Your life changes the morning you accept that fully.","Naval Ravikant"},
{"Work in silence until the result feels calm instead of loud.","Frank Ocean"},
{"Almost everything will work again if you unplug it for a few minutes, including you.","Anne Lamott"},
{"Start before you feel ready. Readiness grows only after the first honest step.","Steven Pressfield"},
{"How we spend our days is how we spend our lives.","Annie Dillard"},
{"Do not save what is left after spending. Spend what is left after saving.","Warren Buffett"},
{"Attention is the rarest and purest form of generosity.","Simone Weil"},
{"People rarely judge you as harshly as you imagine. They are busy worrying about themselves.","Eleanor Roosevelt"},
{"Amateurs sit and wait for inspiration. The rest of us get up and go to work.","Stephen King"},
{"Quiet minds notice what rushed minds walk right past.","Seneca"},
{"Do the thing you fear most and the fear shrinks to its true size.","Ralph Waldo Emerson"},
{"Small daily improvements look invisible until a year passes.","Marcus Aurelius"},
{"Richness is owning your Tuesday morning without asking anyone for permission.","Felix Dennis"},
{"To be loved properly is to feel safe enough to stop performing.","Bell Hooks"},
{"Comfort can slowly steal a whole decade without raising its voice.","Carl Jung"},
{"Taste is knowing what to remove before you add anything else.","Dieter Rams"},
{"Nature does not hurry, yet everything is accomplished.","Lao Tzu"},
{"A ship is safe in harbor, but that is not what ships are built for.","John A. Shedd"},
{"Mood follows action far more reliably than action follows mood.","Oliver Burkeman"},
{"If you buy things you do not need, soon you will sell things you need.","Benjamin Franklin"},
{"Stay close to people who make your nervous system drop its shoulders.","Rainer Maria Rilke"},
{"You cannot heal in the exact environment that keeps draining you.","Brianna Wiest"},
{"Focus means saying no to a hundred good ideas so one real one breathes.","Steve Jobs"},
{"Rest is not a reward you earn after collapse. It is part of the rhythm.","Tricia Hersey"},
{"Every time you choose truth over ease, your spine gets stronger.","Maya Angelou"},
{"Less noise, fewer promises, deeper mornings.","Dieter Rams"}};
  public static String[] today() {
    int day = Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
    return ALL[day % ALL.length];
  }
}
