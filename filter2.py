import pandas as pd

file_path = "C:/Projetos Arquitetura/Vivo PoC Edu/Percipio Resume.xlsx"
print("Lendo arquivo...")
df = pd.read_excel(file_path)
print("Original: " + str(len(df)))

def matches(row):
    text = " ".join([str(val).lower() for val in row.values if pd.notnull(val)])
    keywords = ["engenharia de software", "lideranca", "software engineering", "leadership", "lideran"]
    return any(k in text for k in keywords)

print("Filtrando...")
filtered = df[df.apply(matches, axis=1)]
filtered.to_excel(file_path, index=False)
print("Mantidas: " + str(len(filtered)))
