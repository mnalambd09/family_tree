export interface Person {
  id: string;
  name: string;
  birthDate?: string;
  deathDate?: string;
  photo?: string;
  relation: string;
  bio?: string;
  children?: Person[];
  spouse?: string;
}

export const initialFamilyData: Person = {
  id: "gen1-1",
  name: "Sheikh Mujibur Rahman (Elder)",
  birthDate: "1890",
  deathDate: "1960",
  relation: "Great-Great-Grandfather",
  bio: "The original patriarch who established the family estate.",
  spouse: "Sayera Khatun",
  children: [
    {
      id: "gen2-1",
      name: "Abdur Rahman",
      birthDate: "1920",
      deathDate: "1995",
      relation: "Great-Grandfather",
      bio: "A respected teacher and community leader.",
      spouse: "Zohra Begum",
      children: [
        {
          id: "gen3-1",
          name: "Kamal Uddin",
          birthDate: "1945",
          relation: "Grandfather",
          bio: "An engineer who built many bridges in the country.",
          spouse: "Salma Khatun",
          children: [
            {
              id: "gen4-1",
              name: "Anisur Rahman",
              birthDate: "1970",
              relation: "Father",
              bio: "A doctor dedicated to rural healthcare.",
              spouse: "Farhana Yasmin",
              children: [
                {
                  id: "gen5-1",
                  name: "Tanvir Rahman",
                  birthDate: "1998",
                  relation: "Son",
                  bio: "Software developer and photography enthusiast.",
                  children: [
                    {
                      id: "gen6-1",
                      name: "Ayan Rahman",
                      birthDate: "2024",
                      relation: "Grandson",
                      bio: "The newest addition to our legacy."
                    }
                  ]
                },
                {
                  id: "gen5-2",
                  name: "Samiya Rahman",
                  birthDate: "2002",
                  relation: "Daughter",
                  bio: "Medical student following her father's footsteps."
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};
