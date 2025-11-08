# Neuro-Symbolic CARS — LDOS-CoMoDa (Next.js)

A minimal, deployable demo of compositional generalization for contextual recommendations using a habit-based neuro-symbolic model.

Habit formalization used:

Habits = Context [ Behaviors (Repetition + Positive Reinforcement) ]

- Context: conjunction of contextual features (e.g., `daytype=weekend|weather=sunny`)
- Behaviors: item interactions
- Repetition: normalized frequency of repeating a behavior within a context for a user
- Positive Reinforcement: ratio of positive outcomes (e.g., rating >= 4) for that behavior in that context

Score = 0.6·exact + 0.25·subset + 0.10·similarity + 0.05·priors

- exact: habit strength for exact context
- subset: average of habit strengths over feature-level subsets
- similarity: Jaccard-weighted smoothing from seen contexts
- priors: blend of user-item and global positive rates

This design supports transfer to unseen context compositions via subset aggregation and similarity smoothing.

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Upload the LDOS-CoMoDa CSV (or any CSV with user, item, and rating columns plus context features). Configure columns, set threshold, run Recommend and Evaluate.

## API

- POST `/api/recommend` { data, config, query } → recommendations
- POST `/api/evaluate` { data, config } → { metrics: { hr_at_k, ndcg_at_k, transfer_uplift, n_test } }

## Notes

- Dataset is processed in-memory and sent from the client; no persistence.
- Evaluation uses a simple Leave-One-Context-Out (LOCO) variant: holds out ~20% context combinations (with ≥ 5 interactions) and evaluates transfer.
- This is CPU-light and Vercel-friendly. No heavy ML libraries.
