# Titanic Survival Predictor

A responsive HTML, CSS, and JavaScript interface for the Logistic Regression classifier built in [`Ta.ipynb`](Ta.ipynb). Enter passenger details to see the model's predicted outcome and estimated survival probability. The page also compares the five classifiers evaluated in the notebook and uses a locally stored historical Titanic photograph.

## Run the project

Open `index.html` in a modern browser. No Python server, package installation, or API key is required. To publish it with GitHub Pages, select the repository's `main` branch and `/ (root)` as the Pages source.

## Dataset

The raw dataset used in the project is included at [`data/titanic.csv`](data/titanic.csv). It contains 891 passenger rows and 15 columns, saved from Seaborn's built-in `sns.load_dataset("titanic")` data before the notebook's cleaning steps. The notebook now reads this local copy with `pd.read_csv("data/titanic.csv")`, so it can be run from the project folder without fetching the dataset again.

If you are opening the notebook in Google Colab, upload `data/titanic.csv` using the Files panel first. If Colab places it at `/content/titanic.csv`, change the notebook's load line to `pd.read_csv("/content/titanic.csv")`. To recreate the included CSV from Seaborn yourself:

```python
from pathlib import Path
import seaborn as sns

Path("data").mkdir(exist_ok=True)
sns.load_dataset("titanic").to_csv("data/titanic.csv", index=False)
```

The source dataset is also available in the [Seaborn data repository](https://github.com/mwaskom/seaborn-data/blob/master/titanic.csv).

## Model comparison

These are the accuracies in the notebook's final comparison table, evaluated on the same 20% test split (`random_state=42` for the split):

| Model | Test accuracy |
| --- | ---: |
| Logistic Regression | 80.34% |
| K-Nearest Neighbors (KNN) | 79.21% |
| Naive Bayes | 77.53% |
| Decision Tree | 79.21% |
| Support Vector Machine (SVM) | 67.98% |

The interactive predictor uses Logistic Regression, which the notebook selected and serialized for deployment. The notebook's Decision Tree is created without a fixed `random_state`: its first evaluation reports 80.90%, while the later re-fit used for the final comparison reports 79.21%. This variation is due to the unseeded tree training. Accuracy is an evaluation on this dataset split, not a guarantee for individual passengers or new data.

## Notebook workflow

The notebook loads the included CSV, removes columns not used as model inputs, fills missing ages with the dataset's mean age, and removes rows without an embarkation town. It label-encodes sex and embarkation town, then converts the model columns to integers. The cleaned data is split into 80% training and 20% testing rows with `random_state=42`.

Five classifiers are compared: Logistic Regression, KNN, Gaussian Naive Bayes, Decision Tree, and SVM. KNN is trained on `StandardScaler`-transformed features; the other classifiers use the notebook's integer-encoded features directly. The table above reports accuracy, the fraction of test passengers classified correctly.

## How predictions are made

The page applies the trained Logistic Regression model's coefficients in the browser using this feature order:

1. Passenger class (`pclass`)
2. Sex (`female = 0`, `male = 1`)
3. Age in years
4. Siblings and spouses aboard (`sibsp`)
5. Parents and children aboard (`parch`)
6. Fare
7. Port (`Cherbourg = 0`, `Queenstown = 1`, `Southampton = 2`)
8. Travelling alone (`1` when `sibsp` and `parch` are both zero; otherwise `0`)

The notebook converts the model columns to integers before fitting, so the form accepts whole-number values. The displayed percentage is the model's estimated probability for the entered details. It is an educational estimate, not a certainty or a historical passenger record.

## Project files

- `index.html`, `styles.css`, `app.js` — accessible, responsive prediction interface and client-side inference.
- `Ta.ipynb` — notebook containing data preparation, training, evaluation, and model comparison.
- `data/titanic.csv` — raw Seaborn Titanic dataset used by the notebook.
- `screenshots/` — six chart images exported from the notebook: combined and individual confusion matrices.
- `assets/titanic-ship.jpg` — historical ship photograph used in the page banner.

## Image credit

The banner uses [RMS Titanic 3 (cropped to ship).jpg](https://commons.wikimedia.org/wiki/File:RMS_Titanic_3_(cropped_to_ship).jpg), a photograph of Titanic departing Southampton on 10 April 1912 by F. G. O. Stuart. Wikimedia Commons marks the image as public domain.
