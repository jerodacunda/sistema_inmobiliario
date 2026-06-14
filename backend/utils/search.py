import re

from sqlalchemy import or_


def normalizar_busqueda(buscar: str):
    """
    Normaliza texto libre para búsquedas flexibles.

    Ejemplos:
    'Mitre 123, Dto. 2 Quilmes'
    -> ['Mitre', '123', '2', 'Quilmes']
    """

    buscar = re.sub(r'[.,]', ' ', buscar)
    buscar = re.sub(r'\bdto\b', ' ', buscar, flags=re.IGNORECASE)

    return buscar.strip().split()


def aplicar_busqueda_tokenizada(q, buscar: str, campos):
    """
    Aplica búsqueda tokenizada flexible sobre múltiples campos.

    Cada palabra debe existir en AL MENOS uno de los campos.
    """

    palabras = normalizar_busqueda(buscar)

    for palabra in palabras:
        term = f"%{palabra}%"

        q = q.filter(
            or_(*[
                campo.ilike(term)
                for campo in campos
            ])
        )

    return q