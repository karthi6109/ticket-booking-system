import Show from "../models/Show.js"

export const createShow = async (req, res) => {
  try {
    const { name, startTime, totalSeats } = req.body

    if (!name || !startTime || !totalSeats) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const show = await Show.create(name, startTime, totalSeats)
    res.status(201).json(show)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getAllShows = async (req, res) => {
  try {
    const shows = await Show.getAll()
    res.json(shows)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getShowById = async (req, res) => {
  try {
    const { id } = req.params
    const show = await Show.getById(id)

    if (!show) {
      return res.status(404).json({ error: "Show not found" })
    }

    res.json(show)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
